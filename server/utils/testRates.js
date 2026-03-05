import axios from 'axios';

async function test() {
    try {
        const goldRes = await axios.get('https://api.gold-api.com/price/XAU');
        const silverRes = await axios.get('https://api.gold-api.com/price/XAG');
        const exRes = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');

        console.log('GOLD (USD/oz):', goldRes.data.price);
        console.log('SILVER (USD/oz):', silverRes.data.price);
        console.log('USD to INR:', exRes.data.rates.INR);

        const inrRate = exRes.data.rates.INR;
        const TROY_OZ_TO_GRAM = 31.1035;

        const gold24k = (goldRes.data.price * inrRate) / TROY_OZ_TO_GRAM;
        const gold22k = gold24k * (22 / 24);
        const silver = (silverRes.data.price * inrRate) / TROY_OZ_TO_GRAM;

        console.log('Calculated INR per gram:');
        console.log('Gold 24K:', gold24k);
        console.log('Gold 22K:', gold22k);
        console.log('Silver:', silver);
    } catch (e) {
        console.error(e.message);
    }
}

test();
