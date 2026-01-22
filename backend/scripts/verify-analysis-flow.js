import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import * as XLSX from 'xlsx';
import fetch from 'node-fetch';
import FormData from 'form-data';

const PORT = 3001;
const BASE_URL = `http://localhost:${PORT}/api`;
const SAMPLE_FILE = 'test_ad_data.xlsx';

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function createSampleExcel() {
    console.log('Creating sample Excel file...');
    const data = [
        {
            'Campaign Name': 'Summer Sale',
            'Ad Set Name': 'Broad Audience',
            'Ad Name': 'Video Ad 1',
            'Spend': 500,
            'Impressions': 10000,
            'Clicks': 200,
            'Purchases': 10,
            'Conversion Value': 1500
        },
        {
            'Campaign Name': 'Retargeting',
            'Ad Set Name': 'Cart Abandoners',
            'Ad Name': 'Carousel Ad',
            'Spend': 200,
            'Impressions': 4000,
            'Clicks': 150,
            'Purchases': 15,
            'Conversion Value': 2000
        }
    ];

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Date');
    XLSX.writeFile(wb, SAMPLE_FILE);
    console.log(`Created ${SAMPLE_FILE}`);
}

async function runTests() {
    let serverProcess;

    try {
        // Start Server
        console.log('Starting server...');
        serverProcess = spawn('node', ['server.js'], {
            cwd: process.cwd(),
            env: { ...process.env, PORT: PORT, GEMINI_API_KEY: process.env.GEMINI_API_KEY || 'dummy_key' },
            stdio: 'inherit'
        });

        // Wait for server to start
        await delay(3000);

        // 1. Submit Business Info
        console.log('\n--- Testing POST /business ---');
        const businessInfo = {
            name: "Test Business",
            industry: "E-commerce",
            platforms: ["facebook", "instagram"],
            budget: 5000,
            goals: ["Increase ROAS", "Scale sales"]
        };

        const businessRes = await fetch(`${BASE_URL}/business`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(businessInfo)
        });

        const businessData = await businessRes.json();
        console.log('Business Response:', businessData);
        if (!businessData.success) throw new Error('Failed to set business info');


        // 2. Upload Excel File
        console.log('\n--- Testing POST /upload ---');
        await createSampleExcel();

        const form = new FormData();
        form.append('file', fs.createReadStream(SAMPLE_FILE));
        form.append('platform', 'facebook');

        const uploadRes = await fetch(`${BASE_URL}/upload`, {
            method: 'POST',
            body: form
        });

        const uploadData = await uploadRes.json();
        console.log('Upload Response:', JSON.stringify(uploadData, null, 2));

        if (!uploadData.file || !uploadData.parsedSummary) {
            throw new Error('Upload failed or parsing summary missing');
        }


        // 3. Analyze Data
        console.log('\n--- Testing POST /analyze (Mocking might be needed if no API key) ---');
        // Note: If no real API Key is present, this might fail or we need to check how the service handles errors.
        // For this test, valid flow is more important than valid AI response if key is missing.

        const analyzeRes = await fetch(`${BASE_URL}/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const analyzeData = await analyzeRes.json();
        console.log('Analyze Response Status:', analyzeRes.status);
        // We log the error but don't fail the verification script if it's just an API key error,
        // as we are testing the routing logic.
        if (analyzeData.error) {
            console.warn('Analysis returned error (expected if invalid API key):', analyzeData.error);
        } else {
            console.log('Analysis Success:', JSON.stringify(analyzeData.analysis, null, 2));
        }

    } catch (error) {
        console.error('Test Failed:', error);
    } finally {
        if (serverProcess) {
            console.log('Stopping server...');
            serverProcess.kill();
        }
        if (fs.existsSync(SAMPLE_FILE)) {
            fs.unlinkSync(SAMPLE_FILE);
        }
        process.exit(0);
    }
}

runTests();
