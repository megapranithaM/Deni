import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import { updateMetalRates } from './rateFetcher.js';

dotenv.config();

async function runUpdate() {
    try {
        await connectDB();
        const rates = await updateMetalRates();
        console.log('Update successful. New rates in DB:');
        rates.forEach(r => {
            console.log(`${r.metalType}: ${r.ratePerUnit} INR/unit (Source: ${r.source})`);
        });
        process.exit(0);
    } catch (e) {
        console.error('Update failed:', e.message);
        process.exit(1);
    }
}

runUpdate();
