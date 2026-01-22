/**
 * Excel Parser Tests
 * Creates sample Excel files and verifies parser extracts correct metrics
 */

import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseExcel } from '../services/excelParser.js';
import { metaAdsData, expectedMetaSummary } from './sample-data/meta-ads-sample.js';
import { googleAdsData, expectedGoogleSummary } from './sample-data/google-ads-sample.js';
import { linkedInAdsData, expectedLinkedInSummary } from './sample-data/linkedin-ads-sample.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test results
let passed = 0;
let failed = 0;
const errors = [];

function assert(condition, message) {
    if (condition) {
        passed++;
        console.log(`  ✅ ${message}`);
    } else {
        failed++;
        errors.push(message);
        console.log(`  ❌ ${message}`);
    }
}

function assertApproxEqual(actual, expected, message, tolerance = 0.01) {
    const diff = Math.abs(actual - expected);
    const isClose = diff <= Math.abs(expected * tolerance) || diff <= tolerance;
    assert(isClose, `${message} (expected: ${expected}, actual: ${actual})`);
}

/**
 * Create an Excel file from JSON data
 */
function createExcelBuffer(data) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

/**
 * Save Excel file to disk for inspection
 */
function saveExcelFile(data, filename) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ad Data');

    const outputDir = path.join(__dirname, 'excel-files');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const filepath = path.join(outputDir, filename);
    XLSX.writeFile(workbook, filepath);
    console.log(`  📁 Saved: ${filepath}`);
    return filepath;
}

// ============================================
// Test Suite: Meta (Facebook) Ads Parser
// ============================================
console.log('\n📊 Testing Meta (Facebook) Ads Parser\n');

// Create and save Meta Ads Excel file
const metaExcelBuffer = createExcelBuffer(metaAdsData);
saveExcelFile(metaAdsData, 'meta-ads-sample.xlsx');

// Parse the buffer
const metaResult = parseExcel(metaExcelBuffer, 'facebook');

console.log('\n  Campaign Parsing:');
assert(metaResult.campaigns.length === expectedMetaSummary.totalCampaigns,
    `Campaign count matches (${metaResult.campaigns.length})`);

// Check first campaign fields
const metaCampaign1 = metaResult.campaigns[0];
assert(metaCampaign1.campaignName === 'Summer Sale 2024',
    'Campaign name extracted correctly');
assert(metaCampaign1.adSetName === 'Lookalike - US',
    'Ad set name extracted correctly');
assert(metaCampaign1.adName === 'Video Ad 1',
    'Ad name extracted correctly');
assertApproxEqual(metaCampaign1.spend, 1250.50, 'Spend extracted correctly');
assert(metaCampaign1.impressions === 150000, 'Impressions extracted correctly');
assert(metaCampaign1.clicks === 3200, 'Clicks extracted correctly');
assertApproxEqual(metaCampaign1.ctr, 2.13, 'CTR extracted correctly');
assert(metaCampaign1.conversions === 45, 'Conversions extracted correctly');
assertApproxEqual(metaCampaign1.roas, 3.60, 'ROAS extracted correctly');

console.log('\n  Summary Metrics:');
assertApproxEqual(metaResult.summary.totalSpend, expectedMetaSummary.totalSpend,
    'Total spend calculated correctly');
assert(metaResult.summary.totalImpressions === expectedMetaSummary.totalImpressions,
    `Total impressions: ${metaResult.summary.totalImpressions}`);
assert(metaResult.summary.totalClicks === expectedMetaSummary.totalClicks,
    `Total clicks: ${metaResult.summary.totalClicks}`);
assert(metaResult.summary.totalConversions === expectedMetaSummary.totalConversions,
    `Total conversions: ${metaResult.summary.totalConversions}`);
assertApproxEqual(metaResult.summary.totalConversionValue, expectedMetaSummary.totalConversionValue,
    'Total conversion value calculated correctly');

// Verify calculated metrics
const expectedAvgCTR = (expectedMetaSummary.totalClicks / expectedMetaSummary.totalImpressions) * 100;
assertApproxEqual(metaResult.summary.avgCTR, expectedAvgCTR, 'Average CTR calculated correctly');

// ============================================
// Test Suite: Google Ads Parser
// ============================================
console.log('\n\n📊 Testing Google Ads Parser\n');

// Create and save Google Ads Excel file
const googleExcelBuffer = createExcelBuffer(googleAdsData);
saveExcelFile(googleAdsData, 'google-ads-sample.xlsx');

// Parse the buffer
const googleResult = parseExcel(googleExcelBuffer, 'google');

console.log('\n  Campaign Parsing:');
assert(googleResult.campaigns.length === expectedGoogleSummary.totalCampaigns,
    `Campaign count matches (${googleResult.campaigns.length})`);

// Check first campaign fields
const googleCampaign1 = googleResult.campaigns[0];
assert(googleCampaign1.campaignName === 'Search - Brand Keywords',
    'Campaign name extracted correctly');
assert(googleCampaign1.adSetName === 'Brand Exact Match',
    'Ad group name extracted correctly');

// Test currency parsing (values like "$2,450.00")
assertApproxEqual(googleCampaign1.spend, 2450.00,
    'Currency spend parsed correctly (removes $ and commas)');
assert(googleCampaign1.impressions === 85000, 'Impressions extracted correctly');
assert(googleCampaign1.clicks === 12500, 'Clicks extracted correctly');
assertApproxEqual(googleCampaign1.ctr, 14.71, 'CTR percentage parsed correctly');
assert(googleCampaign1.conversions === 380, 'Conversions extracted correctly');

console.log('\n  Summary Metrics:');
assertApproxEqual(googleResult.summary.totalSpend, expectedGoogleSummary.totalSpend,
    'Total spend calculated correctly');
assert(googleResult.summary.totalImpressions === expectedGoogleSummary.totalImpressions,
    `Total impressions: ${googleResult.summary.totalImpressions}`);
assert(googleResult.summary.totalClicks === expectedGoogleSummary.totalClicks,
    `Total clicks: ${googleResult.summary.totalClicks}`);
assert(googleResult.summary.totalConversions === expectedGoogleSummary.totalConversions,
    `Total conversions: ${googleResult.summary.totalConversions}`);
assertApproxEqual(googleResult.summary.totalConversionValue, expectedGoogleSummary.totalConversionValue,
    'Total conversion value calculated correctly');

// ============================================
// Test Suite: LinkedIn Ads Parser
// ============================================
console.log('\n\n📊 Testing LinkedIn Ads Parser\n');

// Create and save LinkedIn Ads Excel file
const linkedInExcelBuffer = createExcelBuffer(linkedInAdsData);
saveExcelFile(linkedInAdsData, 'linkedin-ads-sample.xlsx');

// Parse the buffer
const linkedInResult = parseExcel(linkedInExcelBuffer, 'linkedin');

console.log('\n  Campaign Parsing:');
assert(linkedInResult.campaigns.length === expectedLinkedInSummary.totalCampaigns,
    `Campaign count matches (${linkedInResult.campaigns.length})`);

// Check first campaign fields
const linkedInCampaign1 = linkedInResult.campaigns[0];
assert(linkedInCampaign1.campaignName === 'B2B Lead Gen - Decision Makers',
    'Campaign name extracted correctly');
assert(linkedInCampaign1.adSetName === 'Q1 Lead Generation',
    'Campaign group extracted correctly');
assertApproxEqual(linkedInCampaign1.spend, 3500.00, 'Spend extracted correctly');
assert(linkedInCampaign1.impressions === 45000, 'Impressions extracted correctly');
assert(linkedInCampaign1.clicks === 680, 'Clicks extracted correctly');
assertApproxEqual(linkedInCampaign1.ctr, 1.51, 'Click rate parsed correctly');
assert(linkedInCampaign1.conversions === 125, 'Lead form opens extracted as conversions');
assertApproxEqual(linkedInCampaign1.conversionValue, 12500.00, 'Conversion value extracted correctly');

console.log('\n  Summary Metrics:');
assertApproxEqual(linkedInResult.summary.totalSpend, expectedLinkedInSummary.totalSpend,
    'Total spend calculated correctly');
assert(linkedInResult.summary.totalImpressions === expectedLinkedInSummary.totalImpressions,
    `Total impressions: ${linkedInResult.summary.totalImpressions}`);
assert(linkedInResult.summary.totalClicks === expectedLinkedInSummary.totalClicks,
    `Total clicks: ${linkedInResult.summary.totalClicks}`);
assert(linkedInResult.summary.totalConversions === expectedLinkedInSummary.totalConversions,
    `Total conversions: ${linkedInResult.summary.totalConversions}`);
assertApproxEqual(linkedInResult.summary.totalConversionValue, expectedLinkedInSummary.totalConversionValue,
    'Total conversion value calculated correctly');

// ============================================
// Test: Edge Cases
// ============================================
console.log('\n\n📊 Testing Edge Cases\n');

// Test empty file handling
console.log('\n  Empty File Handling:');
try {
    const emptyBuffer = createExcelBuffer([]);
    parseExcel(emptyBuffer, 'facebook');
    assert(false, 'Should throw error for empty file');
} catch (error) {
    assert(error.message === 'Excel file contains no data',
        'Empty file throws appropriate error');
}

// Test unknown platform falls back to facebook mappings
console.log('\n  Unknown Platform Fallback:');
const unknownPlatformResult = parseExcel(metaExcelBuffer, 'tiktok');
assert(unknownPlatformResult.campaigns.length === 5,
    'Unknown platform uses fallback mappings');
assert(unknownPlatformResult.platform === 'tiktok',
    'Platform name preserved');

// Test derived metrics calculation
console.log('\n  Derived Metrics Calculation:');
const rawDataNoCTR = [{
    'Campaign name': 'Test Campaign',
    'Amount spent (USD)': 100,
    'Impressions': 10000,
    'Link clicks': 200,
    'Purchases': 5,
    'Purchase conversion value': 250
    // No CTR, CPC, CPM, ROAS provided - should be calculated
}];
const bufferNoCTR = createExcelBuffer(rawDataNoCTR);
const resultNoCTR = parseExcel(bufferNoCTR, 'facebook');
const campaign = resultNoCTR.campaigns[0];

assertApproxEqual(campaign.ctr, 2.0, 'CTR calculated from clicks/impressions');
assertApproxEqual(campaign.cpc, 0.5, 'CPC calculated from spend/clicks');
assertApproxEqual(campaign.cpm, 10.0, 'CPM calculated from (spend/impressions)*1000');
assertApproxEqual(campaign.roas, 2.5, 'ROAS calculated from conversionValue/spend');

// ============================================
// Summary
// ============================================
console.log('\n\n' + '='.repeat(50));
console.log('📋 TEST SUMMARY');
console.log('='.repeat(50));
console.log(`\n  ✅ Passed: ${passed}`);
console.log(`  ❌ Failed: ${failed}`);
console.log(`  📊 Total:  ${passed + failed}\n`);

if (failed > 0) {
    console.log('  Failed Tests:');
    errors.forEach(err => console.log(`    - ${err}`));
    console.log('');
    process.exit(1);
} else {
    console.log('  🎉 All tests passed!\n');
    console.log('  Sample Excel files saved in: tests/excel-files/');
    console.log('    - meta-ads-sample.xlsx');
    console.log('    - google-ads-sample.xlsx');
    console.log('    - linkedin-ads-sample.xlsx\n');
}
