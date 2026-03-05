import axios from 'axios';
import MetalRate from '../models/MetalRate.js';

// Realistic 2026 Indian Market Fallback Rates (INR)
const FALLBACK_RATES = {
    gold_24k: { rate: 16350, unit: 'gram' },
    gold_22k: { rate: 15150, unit: 'gram' },
    silver: { rate: 245, unit: 'gram' },
    platinum: { rate: 5200, unit: 'gram' },
    diamond: { rate: 145000, unit: 'carat' },
};

// Conversion factors
const TROY_OZ_TO_GRAM = 31.1035;
// Indian gold price includes import duties and GST (~10-15% over spot)
const INDIAN_MARKET_PREMIUM = 1.075;

/**
 * Fetch live rates using free, keyless APIs as primary source
 */
const fetchLiveRatesFromFreeSources = async () => {
    try {
        console.log('Attempting to fetch rates from free public APIs...');

        // 1. Get International Spot Prices (USD/oz)
        const goldPromise = axios.get('https://api.gold-api.com/price/XAU', { timeout: 8000 });
        const silverPromise = axios.get('https://api.gold-api.com/price/XAG', { timeout: 8000 });

        // 2. Get Live USD to INR Exchange Rate
        const exchangePromise = axios.get('https://api.exchangerate-api.com/v4/latest/USD', { timeout: 8000 });

        const [goldRes, silverRes, exchangeRes] = await Promise.all([
            goldPromise, silverPromise, exchangePromise
        ]);

        const inrRate = exchangeRes.data.rates.INR;
        const goldSpotUSD = goldRes.data.price;
        const silverSpotUSD = silverRes.data.price;

        if (!goldSpotUSD || !inrRate) throw new Error('Invalid API response');

        // Calculate Indian Market Rates
        // Formula: (SpotPriceUSD * USD-to-INR / TroyOzToGram) * Premium
        const gold24kBase = (goldSpotUSD * inrRate) / TROY_OZ_TO_GRAM;
        const gold24k = Math.round(gold24kBase * INDIAN_MARKET_PREMIUM);
        const gold22k = Math.round(gold24k * (22 / 24));

        const silverBase = (silverSpotUSD * inrRate) / TROY_OZ_TO_GRAM;
        const silver = Math.round(silverBase * INDIAN_MARKET_PREMIUM * 100) / 100;

        // For Platinum, we'll estimate or use a fixed premium if API unavailable
        // Most free APIs don't provide Platinum easily, but we'll try or use fallback scaling
        const platinum = Math.round(gold24k * 0.32); // Rough historical ratio if no direct API

        console.log(`Successfully calculated live Indian rates: 24K Gold: ${gold24k}, Silver: ${silver}`);

        return {
            gold_24k: gold24k,
            gold_22k: gold22k,
            silver: silver,
            platinum: platinum,
            diamond: FALLBACK_RATES.diamond.rate,
            source: 'Live (Spot + FX)'
        };
    } catch (error) {
        console.error('Free API fetch failed:', error.message);
        return null;
    }
};

/**
 * Existing GoldAPI.io fetcher (Legacy/Optional)
 */
const fetchFromGoldAPI = async () => {
    const apiKey = process.env.METAL_API_KEY;
    const baseUrl = process.env.METAL_API_BASE_URL || 'https://www.goldapi.io/api';

    if (!apiKey || apiKey === 'your_goldapi_key') return null;

    const headers = { 'x-access-token': apiKey, 'Content-Type': 'application/json' };

    try {
        const goldResponse = await axios.get(`${baseUrl}/XAU/INR`, { headers, timeout: 5000 });
        const silverResponse = await axios.get(`${baseUrl}/XAG/INR`, { headers, timeout: 5000 });

        const gold24k = goldResponse.data.price_gram_24k || (goldResponse.data.price / TROY_OZ_TO_GRAM);
        const silver = silverResponse.data.price_gram_24k || (silverResponse.data.price / TROY_OZ_TO_GRAM);

        return {
            gold_24k: Math.round(gold24k),
            gold_22k: Math.round(gold24k * (22 / 24)),
            silver: Math.round(silver * 100) / 100,
            platinum: Math.round(gold24k * 0.32),
            diamond: FALLBACK_RATES.diamond.rate,
            source: 'GoldAPI.io'
        };
    } catch (e) {
        return null;
    }
};

/**
 * Update metal rates in database
 */
export const updateMetalRates = async () => {
    console.log(`[${new Date().toISOString()}] Refreshing metal rates...`);

    try {
        // Try Free Sources First (Robust, no key needed)
        let rates = await fetchLiveRatesFromFreeSources();

        // Try Premium API if configured and free failed
        if (!rates) {
            rates = await fetchFromGoldAPI();
        }

        // Final Fallback: use database if fetch fails (Offline mode)
        if (!rates) {
            const cached = await MetalRate.find({});
            if (cached.length > 0) {
                console.log('API unreachable. Using cached rates from database.');
                return cached;
            }

            // If even DB is empty, use hardcoded 2026 fallbacks
            console.log('No cache found. Using hardcoded 2026 fallback rates.');
            rates = {
                gold_24k: FALLBACK_RATES.gold_24k.rate,
                gold_22k: FALLBACK_RATES.gold_22k.rate,
                silver: FALLBACK_RATES.silver.rate,
                platinum: FALLBACK_RATES.platinum.rate,
                diamond: FALLBACK_RATES.diamond.rate,
                source: 'Hardcoded Fallback'
            };
        }

        const rateEntries = [
            { metalType: 'gold_24k', ratePerUnit: rates.gold_24k, unit: 'gram', source: rates.source },
            { metalType: 'gold_22k', ratePerUnit: rates.gold_22k, unit: 'gram', source: rates.source },
            { metalType: 'silver', ratePerUnit: rates.silver, unit: 'gram', source: rates.source },
            { metalType: 'platinum', ratePerUnit: rates.platinum, unit: 'gram', source: rates.source },
            { metalType: 'diamond', ratePerUnit: rates.diamond, unit: 'carat', source: 'Internal Estimation' },
        ];

        const updatedRates = [];
        for (const entry of rateEntries) {
            const updated = await MetalRate.findOneAndUpdate(
                { metalType: entry.metalType },
                { ...entry, lastUpdated: new Date() },
                { upsert: true, new: true }
            );
            updatedRates.push(updated);
        }

        console.log('Rates updated successfully in database.');
        return updatedRates;
    } catch (error) {
        console.error('Fatal error in rate update cycle:', error.message);
        return await MetalRate.find({});
    }
};

/**
 * Get current rates (prioritizes DB for speed and offline reliability)
 */
export const getCurrentRates = async () => {
    const rates = await MetalRate.find({});
    // If empty DB, trigger a fetch
    if (rates.length === 0) {
        return await updateMetalRates();
    }
    return rates;
};

export default { updateMetalRates, getCurrentRates };
