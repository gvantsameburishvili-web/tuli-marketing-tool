import express from 'express';
import { analyzeAdData, getMockAnalysis } from '../services/geminiService.js';

const router = express.Router();

// POST /api/analyze - Run AI analysis on uploaded data
router.post('/analyze', async (req, res, next) => {
    try {
        const { businessInfo, adData } = req.body;

        if (!businessInfo) {
            return res.status(400).json({
                error: 'Missing business information.'
            });
        }

        if (!adData || !Array.isArray(adData) || adData.length === 0) {
            return res.status(400).json({
                error: 'No ad data provided for analysis.'
            });
        }

        // Run AI analysis
        console.log(`DEBUG: Starting analysis for ${businessInfo.name}`);
        console.log(`DEBUG: Ad Data length: ${adData.length}`);
        if (adData.length > 0) {
            console.log('DEBUG: Sample Ad Data:', JSON.stringify(adData[0], null, 2));
        }

        const analysis = await analyzeAdData(businessInfo, adData);

        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            businessName: businessInfo.name,
            platformsAnalyzed: adData.map(d => d.platform),
            analysis
        });
    } catch (error) {
        console.error('Analysis error:', error);

        // Fallback to Mock Data
        console.log('WARN: Falling back to mock analysis data due to API error.');
        const { businessInfo, adData } = req.body;

        const mockAnalysis = getMockAnalysis(businessInfo?.name || 'Business');

        res.json({
            success: true,
            isMock: true,
            timestamp: new Date().toISOString(),
            businessName: businessInfo?.name || 'Business',
            platformsAnalyzed: adData ? adData.map(d => d.platform) : [],
            analysis: mockAnalysis
        });
    }
});

// GET /api/session - Get current session data summary
router.get('/session', (req, res) => {
    const { businessInfo, adData } = req.sessionData;

    res.json({
        hasBusinessInfo: !!businessInfo,
        businessName: businessInfo?.name || null,
        uploadedPlatforms: adData.map(d => d.platform),
        readyForAnalysis: !!businessInfo && adData.length > 0
    });
});

// DELETE /api/session - Clear session data
router.delete('/session', (req, res) => {
    req.sessionData.businessInfo = null;
    req.sessionData.adData = [];
    res.json({ success: true, message: 'Session cleared' });
});

export default router;
