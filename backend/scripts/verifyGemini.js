import { analyzeAdData } from '../services/geminiService.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load env vars from the backend root
dotenv.config({ path: path.join(__dirname, '../.env') });

const dummyBusinessInfo = {
    name: "Test Business",
    description: "Selling organic coffee beans online.",
    goal: "Increase sales",
    platform: "Facebook"
};

const dummyAdData = [
    { campaign_name: "Morning Boost", impressions: 1000, clicks: 50, conversions: 2, spend: 20 },
    { campaign_name: "Night Owl", impressions: 500, clicks: 10, conversions: 0, spend: 15 }
];

console.log("Running Gemini Service Verification...");
try {
    const result = await analyzeAdData(dummyBusinessInfo, dummyAdData);
    console.log("Analysis Result:", JSON.stringify(result, null, 2));
    console.log("✅ Verification Successful");
} catch (error) {
    console.error("❌ Verification Failed:", error);
    process.exit(1);
}
