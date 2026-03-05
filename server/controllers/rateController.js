import { getCurrentRates, updateMetalRates } from '../utils/rateFetcher.js';

// @desc    Get current metal rates
// @route   GET /api/rates
export const getRates = async (req, res) => {
    try {
        const rates = await getCurrentRates();

        const formattedRates = rates.map((rate) => ({
            metalType: rate.metalType,
            ratePerUnit: rate.ratePerUnit,
            unit: rate.unit,
            currency: rate.currency,
            source: rate.source,
            lastUpdated: rate.lastUpdated,
        }));

        res.json({ success: true, data: formattedRates });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Force refresh metal rates (admin)
// @route   POST /api/rates/refresh
export const refreshRates = async (req, res) => {
    try {
        const rates = await updateMetalRates();

        const formattedRates = rates.map((rate) => ({
            metalType: rate.metalType,
            ratePerUnit: rate.ratePerUnit,
            unit: rate.unit,
            currency: rate.currency,
            source: rate.source,
            lastUpdated: rate.lastUpdated,
        }));

        res.json({ success: true, data: formattedRates, message: 'Rates refreshed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
