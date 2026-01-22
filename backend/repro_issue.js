
import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';
import path from 'path';

const API_URL = 'http://localhost:3001/api';

async function testFlow() {
    // 1. Submit Business Info (Session Init)
    console.log('1. Submitting Business Info...');
    const businessRes = await fetch(`${API_URL}/business`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Test Corp',
            industry: 'Tech',
            website: 'example.com',
            targetAudience: 'Devs',
            monthlyBudget: 1000,
            campaignGoals: 'Awareness'
        })
    });
    console.log('Business Info Status:', businessRes.status);

    // 2. Upload File
    console.log('2. Uploading File...');
    const form = new FormData();
    const filePath = '/Users/gvantsameburishvili/digital marketing tool/backend/tests/excel-files/meta-ads-sample.xlsx';
    form.append('file', fs.createReadStream(filePath));
    form.append('platform', 'facebook');

    const uploadRes = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: form
    });
    console.log('Upload Status:', uploadRes.status);
    const uploadJson = await uploadRes.json();
    console.log('Upload Response:', JSON.stringify(uploadJson, null, 2));

    // 3. Analyze
    console.log('3. running Analysis...');
    const analyzeRes = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
    });
    console.log('Analyze Status:', analyzeRes.status);
    const analyzeJson = await analyzeRes.json();
    console.log('Analyze Response:', JSON.stringify(analyzeJson, null, 2)); // Print full response

}

testFlow().catch(console.error);
