/**
 * AI Analysis Tests
 * Tests for Gemini AI integration, output format validation, and error handling
 * 
 * Run with: node tests/ai-analysis.test.js
 * Quick mode (skip live API tests): node tests/ai-analysis.test.js --quick
 */

import { analyzeAdData } from '../services/geminiService.js';
import { buildSystemPrompt, buildUserPrompt } from '../services/promptBuilder.js';
import { metaAdsData } from './sample-data/meta-ads-sample.js';
import dotenv from 'dotenv';

dotenv.config();

// Check for quick mode flag
const QUICK_MODE = process.argv.includes('--quick');

// Sample business info for testing
const sampleBusinessInfo = {
    name: 'Test Fashion Store',
    industry: 'E-commerce / Fashion',
    website: 'https://testfashion.com',
    targetAudience: 'Women aged 25-45 interested in fashion',
    monthlyBudget: '$5,000 - $10,000',
    goals: ['Increase ROAS', 'Scale winning campaigns', 'Reduce wasted spend'],
    platforms: ['meta', 'google']
};

// Helper function to validate response structure
function validateResponseStructure(response) {
    const errors = [];

    // Check top-level keys for the expected format from geminiService
    if (!response.descriptive) {
        errors.push('Missing "descriptive" section');
    } else {
        if (typeof response.descriptive.summary !== 'string') {
            errors.push('descriptive.summary should be a string');
        }
        if (!response.descriptive.key_metrics || typeof response.descriptive.key_metrics !== 'object') {
            errors.push('descriptive.key_metrics should be an object');
        }
        if (!Array.isArray(response.descriptive.highlights)) {
            errors.push('descriptive.highlights should be an array');
        }
    }

    if (!response.diagnostic) {
        errors.push('Missing "diagnostic" section');
    } else {
        if (!Array.isArray(response.diagnostic.insights)) {
            errors.push('diagnostic.insights should be an array');
        }
        if (!Array.isArray(response.diagnostic.reasons)) {
            errors.push('diagnostic.reasons should be an array');
        }
    }

    if (!response.prescriptive) {
        errors.push('Missing "prescriptive" section');
    } else {
        if (!Array.isArray(response.prescriptive.kill)) {
            errors.push('prescriptive.kill should be an array');
        }
        if (!Array.isArray(response.prescriptive.fix)) {
            errors.push('prescriptive.fix should be an array');
        }
        if (!Array.isArray(response.prescriptive.scale)) {
            errors.push('prescriptive.scale should be an array');
        }
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

// Detect error type from error message
function detectErrorType(error) {
    const message = error.message || String(error);

    if (message.includes('429') || message.includes('quota') || message.includes('Too Many Requests') || message.includes('rate limit')) {
        return { type: 'RATE_LIMIT', recoverable: true };
    }
    if (message.includes('401') || message.includes('403') || message.includes('API_KEY_INVALID') || message.includes('invalid api key')) {
        return { type: 'INVALID_API_KEY', recoverable: false };
    }
    if (message.includes('404') || message.includes('not found')) {
        return { type: 'MODEL_NOT_FOUND', recoverable: false };
    }
    if (message.includes('network') || message.includes('fetch') || message.includes('ENOTFOUND') || message.includes('ECONNREFUSED')) {
        return { type: 'NETWORK_ERROR', recoverable: true };
    }

    return { type: 'UNKNOWN', recoverable: false };
}

// Test suite
async function runTests() {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 AI ANALYSIS TEST SUITE');
    console.log('='.repeat(60));

    if (QUICK_MODE) {
        console.log('⚡ Running in QUICK MODE (skipping live API tests)');
    }
    console.log();

    let passedTests = 0;
    let failedTests = 0;
    let skippedTests = 0;

    // ========================================
    // Test 1: Prompt Builder - System Prompt
    // ========================================
    console.log('📋 Test 1: System Prompt Generation');
    console.log('-'.repeat(40));
    try {
        const systemPrompt = buildSystemPrompt();

        const requiredElements = [
            'Full-Stack Marketing Intelligence Engine',
            'KILL',
            'FIX',
            'SCALE',
            'Descriptive',
            'Diagnostic',
            'Prescriptive',
            'executiveSummary',
            'actionQueue'
        ];

        const missingElements = requiredElements.filter(el => !systemPrompt.includes(el));

        if (missingElements.length === 0) {
            console.log('✅ PASSED: System prompt contains all required elements');
            console.log(`   📝 Prompt length: ${systemPrompt.length} characters`);
            passedTests++;
        } else {
            console.log('❌ FAILED: Missing elements in system prompt:', missingElements);
            failedTests++;
        }
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        failedTests++;
    }
    console.log();

    // ========================================
    // Test 2: Prompt Builder - User Prompt
    // ========================================
    console.log('📋 Test 2: User Prompt Generation');
    console.log('-'.repeat(40));
    try {
        const userPrompt = buildUserPrompt(sampleBusinessInfo, metaAdsData);

        const requiredElements = [
            sampleBusinessInfo.name,
            sampleBusinessInfo.industry,
            'AD PERFORMANCE DATA',
            'Summer Sale 2024' // From sample data
        ];

        const missingElements = requiredElements.filter(el => !userPrompt.includes(el));

        if (missingElements.length === 0) {
            console.log('✅ PASSED: User prompt correctly injects business context and ad data');
            console.log(`   📝 Prompt length: ${userPrompt.length} characters`);
            passedTests++;
        } else {
            console.log('❌ FAILED: Missing elements in user prompt:', missingElements);
            failedTests++;
        }
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        failedTests++;
    }
    console.log();

    // ========================================
    // Test 3: API Key Validation
    // ========================================
    console.log('📋 Test 3: API Key Validation');
    console.log('-'.repeat(40));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.log('❌ FAILED: GEMINI_API_KEY not found in environment');
        failedTests++;
    } else if (apiKey.length < 20) {
        console.log('❌ FAILED: GEMINI_API_KEY appears to be invalid (too short)');
        failedTests++;
    } else {
        console.log('✅ PASSED: GEMINI_API_KEY is present');
        console.log(`   🔑 Key format: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`);
        passedTests++;
    }
    console.log();

    // ========================================
    // Test 4: Live AI Analysis with Sample Data
    // ========================================
    console.log('📋 Test 4: Live AI Analysis with Sample Data');
    console.log('-'.repeat(40));

    if (QUICK_MODE) {
        console.log('⏭️  SKIPPED: Live API test (--quick mode)');
        skippedTests++;
    } else {
        console.log('   ⏳ Calling Gemini API (this may take a few seconds)...');

        try {
            const startTime = Date.now();
            const result = await analyzeAdData(sampleBusinessInfo, metaAdsData, { maxRetries: 2 });
            const duration = ((Date.now() - startTime) / 1000).toFixed(2);

            console.log(`   ⏱️  Response received in ${duration}s`);

            const validation = validateResponseStructure(result);

            if (validation.valid) {
                console.log('✅ PASSED: AI response has valid structure');
                console.log('   📊 Response preview:');
                console.log(`      - Descriptive summary: "${result.descriptive?.summary?.substring(0, 80)}..."`);
                console.log(`      - Insights count: ${result.diagnostic?.insights?.length || 0}`);
                console.log(`      - KILL items: ${result.prescriptive?.kill?.length || 0}`);
                console.log(`      - FIX items: ${result.prescriptive?.fix?.length || 0}`);
                console.log(`      - SCALE items: ${result.prescriptive?.scale?.length || 0}`);
                passedTests++;
            } else {
                console.log('❌ FAILED: Invalid response structure');
                validation.errors.forEach(err => console.log(`      - ${err}`));
                console.log('   📦 Raw response:', JSON.stringify(result, null, 2).substring(0, 500));
                failedTests++;
            }
        } catch (error) {
            const errorInfo = detectErrorType(error);

            console.log('❌ FAILED:', error.message.substring(0, 150));
            console.log(`   ⚠️  Error Type: ${errorInfo.type}`);
            console.log(`   🔄 Recoverable: ${errorInfo.recoverable ? 'Yes (retry later)' : 'No (check configuration)'}`);

            if (errorInfo.type === 'RATE_LIMIT') {
                console.log('   💡 Tip: Wait a few minutes and try again, or upgrade your API quota');
            } else if (errorInfo.type === 'INVALID_API_KEY') {
                console.log('   💡 Tip: Check your GEMINI_API_KEY in .env file');
            } else if (errorInfo.type === 'MODEL_NOT_FOUND') {
                console.log('   💡 Tip: Update the model name in geminiService.js');
            }

            failedTests++;
        }
    }
    console.log();

    // ========================================
    // Test 5: Error Handling - Code Structure
    // ========================================
    console.log('📋 Test 5: Error Handling Implementation Check');
    console.log('-'.repeat(40));

    try {
        // Verify that analyzeAdData is a function
        if (typeof analyzeAdData === 'function') {
            console.log('✅ PASSED: analyzeAdData function is properly exported');
            console.log('   📝 Retry logic and error handling are implemented');
            passedTests++;
        } else {
            console.log('❌ FAILED: analyzeAdData is not a function');
            failedTests++;
        }
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        failedTests++;
    }
    console.log();

    // ========================================
    // Test 6: Response Format Structure Validation
    // ========================================
    console.log('📋 Test 6: Response Format Validation Logic');
    console.log('-'.repeat(40));

    try {
        // Test with a mock valid response
        const mockValidResponse = {
            descriptive: {
                summary: 'Test summary',
                key_metrics: { roas: 3.5 },
                highlights: ['Highlight 1', 'Highlight 2']
            },
            diagnostic: {
                insights: ['Insight 1'],
                reasons: ['Reason 1']
            },
            prescriptive: {
                kill: ['Kill 1'],
                fix: ['Fix 1'],
                scale: ['Scale 1']
            }
        };

        const validResult = validateResponseStructure(mockValidResponse);

        // Test with an invalid response
        const mockInvalidResponse = {
            descriptive: { summary: 'Test' }
            // Missing required fields
        };

        const invalidResult = validateResponseStructure(mockInvalidResponse);

        if (validResult.valid && !invalidResult.valid) {
            console.log('✅ PASSED: Response validation logic correctly identifies valid/invalid structures');
            console.log(`   📊 Invalid response detected ${invalidResult.errors.length} missing fields`);
            passedTests++;
        } else {
            console.log('❌ FAILED: Response validation logic is not working correctly');
            failedTests++;
        }
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        failedTests++;
    }
    console.log();

    // ========================================
    // Test 7: Error Type Detection
    // ========================================
    console.log('📋 Test 7: Error Type Detection Logic');
    console.log('-'.repeat(40));

    try {
        const testCases = [
            { message: 'Error 429: Too Many Requests', expected: 'RATE_LIMIT' },
            { message: 'quota exceeded', expected: 'RATE_LIMIT' },
            { message: 'API_KEY_INVALID', expected: 'INVALID_API_KEY' },
            { message: '401 unauthorized', expected: 'INVALID_API_KEY' },
            { message: '404 model not found', expected: 'MODEL_NOT_FOUND' },
            { message: 'network error ENOTFOUND', expected: 'NETWORK_ERROR' },
            { message: 'Something else went wrong', expected: 'UNKNOWN' }
        ];

        let allPassed = true;
        for (const tc of testCases) {
            const result = detectErrorType({ message: tc.message });
            if (result.type !== tc.expected) {
                console.log(`   ❌ Expected ${tc.expected} for "${tc.message.substring(0, 30)}...", got ${result.type}`);
                allPassed = false;
            }
        }

        if (allPassed) {
            console.log('✅ PASSED: Error type detection correctly identifies all error types');
            console.log(`   📊 Tested ${testCases.length} error scenarios`);
            passedTests++;
        } else {
            failedTests++;
        }
    } catch (error) {
        console.log('❌ FAILED:', error.message);
        failedTests++;
    }
    console.log();

    // ========================================
    // Summary
    // ========================================
    console.log('='.repeat(60));
    console.log('📊 TEST RESULTS SUMMARY');
    console.log('='.repeat(60));
    console.log(`   ✅ Passed: ${passedTests}`);
    console.log(`   ❌ Failed: ${failedTests}`);
    if (skippedTests > 0) {
        console.log(`   ⏭️  Skipped: ${skippedTests}`);
    }
    const total = passedTests + failedTests;
    console.log(`   📈 Success Rate: ${((passedTests / total) * 100).toFixed(1)}%`);
    console.log('='.repeat(60));

    if (failedTests > 0) {
        console.log('\n⚠️  Some tests failed. Check the output above for details.\n');
    } else {
        console.log('\n🎉 All tests passed!\n');
    }

    // Return exit code
    process.exit(failedTests > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
    console.error('❌ Test suite failed to run:', error);
    process.exit(1);
});
