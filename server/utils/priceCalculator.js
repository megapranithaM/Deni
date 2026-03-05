import { getCurrentRates } from './rateFetcher.js';

/**
 * Calculate product price dynamically based on live metal rates
 * Formula: (Live Metal Rate × Weight) + Making Charge + GST
 * For diamonds: (Carat Rate × Carat Weight) + Making Charges + GST
 */
export const calculatePrice = async (product) => {
    const rates = await getCurrentRates();
    const rateMap = {};
    rates.forEach((r) => {
        rateMap[r.metalType] = r.ratePerUnit;
    });

    let basePrice = 0;
    const metalType = product.metalType;
    const weight = product.weight;
    const makingCharge = product.makingCharge;
    const gstPercentage = product.gstPercentage || 3;

    switch (metalType) {
        case 'gold':
            // Use purity to determine rate
            if (product.purity === '24K') {
                basePrice = (rateMap['gold_24k'] || 0) * weight;
            } else if (product.purity === '22K') {
                basePrice = (rateMap['gold_22k'] || 0) * weight;
            } else if (product.purity === '18K') {
                basePrice = (rateMap['gold_24k'] || 0) * (18 / 24) * weight;
            } else if (product.purity === '14K') {
                basePrice = (rateMap['gold_24k'] || 0) * (14 / 24) * weight;
            } else {
                basePrice = (rateMap['gold_22k'] || 0) * weight;
            }
            break;

        case 'silver':
            basePrice = (rateMap['silver'] || 0) * weight;
            break;

        case 'platinum':
            basePrice = (rateMap['platinum'] || 0) * weight;
            break;

        case 'diamond':
            // For diamond: carat rate × carat weight
            const caratWeight = product.caratWeight || 1;
            basePrice = (rateMap['diamond'] || 0) * caratWeight;
            break;

        default:
            basePrice = 0;
    }

    const priceBeforeGST = basePrice + makingCharge;
    const gstAmount = (priceBeforeGST * gstPercentage) / 100;
    const totalPrice = priceBeforeGST + gstAmount;

    return {
        metalRate: basePrice / (metalType === 'diamond' ? (product.caratWeight || 1) : weight),
        basePrice: Math.round(basePrice),
        makingCharge: Math.round(makingCharge),
        gstAmount: Math.round(gstAmount),
        totalPrice: Math.round(totalPrice),
        gstPercentage,
    };
};

export default calculatePrice;
