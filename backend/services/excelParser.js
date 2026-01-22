import * as XLSX from 'xlsx';

/**
 * Parse Excel file buffer and extract ad metrics
 * @param {Buffer} buffer - Excel file buffer
 * @param {string} platform - Ad platform (facebook, google, linkedin, etc.)
 * @returns {Object} Parsed data with campaigns and summary
 */
export function parseExcel(buffer, platform) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(worksheet);

    if (rawData.length > 0) {
        console.log('DEBUG: Excel Parser found headers:', Object.keys(rawData[0]));
        console.log('DEBUG: First row sample:', rawData[0]);
    }

    if (rawData.length === 0) {
        throw new Error('Excel file contains no data');
    }

    // Normalize column names (handle different platform exports)
    const campaigns = rawData.map(row => normalizeRow(row, platform));

    // Calculate summary metrics
    const summary = calculateSummary(campaigns);

    return {
        platform,
        campaigns,
        summary,
        rawColumns: Object.keys(rawData[0] || {})
    };
}

/**
 * Normalize row data from different platform formats
 */
function normalizeRow(row, platform) {
    const normalized = {
        campaignName: '',
        adSetName: '',
        adName: '',
        spend: 0,
        impressions: 0,
        clicks: 0,
        ctr: 0,
        cpc: 0,
        cpm: 0,
        conversions: 0,
        conversionValue: 0,
        roas: 0,
        frequency: 0
    };

    // Common field mappings for different platforms
    const fieldMappings = {
        facebook: {
            campaignName: ['Campaign name', 'Campaign Name', 'campaign_name', 'Campaign'],
            adSetName: ['Ad set name', 'Ad Set Name', 'adset_name', 'Ad Set'],
            adName: ['Ad name', 'Ad Name', 'ad_name', 'Ad'],
            spend: ['Amount spent (USD)', 'Spend', 'spend', 'Amount Spent', 'Cost'],
            impressions: ['Impressions', 'impressions', 'Impr.'],
            clicks: ['Link clicks', 'Clicks', 'clicks', 'Link Clicks'],
            ctr: ['CTR (link click-through rate)', 'CTR', 'ctr', 'Click-Through Rate'],
            cpc: ['Cost per link click', 'CPC', 'cpc', 'Cost Per Click'],
            cpm: ['CPM', 'cpm', 'Cost per 1,000 impressions'],
            conversions: ['Purchases', 'Conversions', 'conversions', 'Results'],
            conversionValue: ['Purchase conversion value', 'Conversion Value', 'Revenue'],
            roas: ['Purchase ROAS', 'ROAS', 'roas', 'Return on Ad Spend'],
            frequency: ['Frequency', 'frequency']
        },
        google: {
            campaignName: ['Campaign', 'Campaign name', 'campaign'],
            adSetName: ['Ad group', 'Ad Group', 'ad_group'],
            adName: ['Ad', 'Ad name'],
            spend: ['Cost', 'Spend', 'cost'],
            impressions: ['Impr.', 'Impressions', 'impressions'],
            clicks: ['Clicks', 'clicks'],
            ctr: ['CTR', 'ctr'],
            cpc: ['Avg. CPC', 'CPC', 'cpc'],
            conversions: ['Conversions', 'Conv.', 'conversions'],
            conversionValue: ['Conv. value', 'Conversion Value'],
            roas: ['ROAS', 'Conv. value / cost']
        },
        linkedin: {
            campaignName: ['Campaign Name', 'Campaign', 'campaign_name'],
            adSetName: ['Campaign Group', 'Ad Set'],
            spend: ['Total Spent', 'Spend', 'Cost'],
            impressions: ['Impressions', 'impressions'],
            clicks: ['Clicks', 'clicks'],
            ctr: ['Click Rate', 'CTR', 'ctr'],
            cpc: ['Average CPC', 'CPC'],
            conversions: ['Conversions', 'Leads', 'Lead Form Opens'],
            conversionValue: ['Conversion Value']
        }
    };

    const mappings = fieldMappings[platform] || fieldMappings.facebook;

    // Map fields
    for (const [normalizedKey, possibleKeys] of Object.entries(mappings)) {
        for (const key of possibleKeys) {
            if (row[key] !== undefined) {
                normalized[normalizedKey] = parseValue(row[key], normalizedKey);
                break;
            }
        }
    }

    // Calculate derived metrics if missing
    if (normalized.ctr === 0 && normalized.clicks > 0 && normalized.impressions > 0) {
        normalized.ctr = (normalized.clicks / normalized.impressions) * 100;
    }
    if (normalized.cpc === 0 && normalized.clicks > 0 && normalized.spend > 0) {
        normalized.cpc = normalized.spend / normalized.clicks;
    }
    if (normalized.cpm === 0 && normalized.impressions > 0 && normalized.spend > 0) {
        normalized.cpm = (normalized.spend / normalized.impressions) * 1000;
    }
    if (normalized.roas === 0 && normalized.conversionValue > 0 && normalized.spend > 0) {
        normalized.roas = normalized.conversionValue / normalized.spend;
    }

    return normalized;
}

/**
 * Parse value from string, handling currency symbols and percentages
 */
function parseValue(value, fieldName) {
    if (value === undefined || value === null || value === '') return 0;
    if (typeof value === 'number') return value;

    let strValue = String(value).trim();

    // Remove currency symbols
    strValue = strValue.replace(/[$€£¥₹,]/g, '');

    // Handle percentages
    if (strValue.endsWith('%')) {
        strValue = strValue.replace('%', '');
        return parseFloat(strValue) || 0;
    }

    // Handle 'K' and 'M' suffixes
    if (strValue.endsWith('K') || strValue.endsWith('k')) {
        return parseFloat(strValue.replace(/[Kk]/, '')) * 1000;
    }
    if (strValue.endsWith('M') || strValue.endsWith('m')) {
        return parseFloat(strValue.replace(/[Mm]/, '')) * 1000000;
    }

    const parsed = parseFloat(strValue);
    return isNaN(parsed) ? (fieldName.includes('Name') ? strValue : 0) : parsed;
}

/**
 * Calculate summary metrics from campaigns
 */
function calculateSummary(campaigns) {
    const summary = {
        totalCampaigns: campaigns.length,
        totalSpend: 0,
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        totalConversionValue: 0,
        avgCTR: 0,
        avgCPC: 0,
        avgCPM: 0,
        overallROAS: 0
    };

    for (const campaign of campaigns) {
        summary.totalSpend += campaign.spend || 0;
        summary.totalImpressions += campaign.impressions || 0;
        summary.totalClicks += campaign.clicks || 0;
        summary.totalConversions += campaign.conversions || 0;
        summary.totalConversionValue += campaign.conversionValue || 0;
    }

    // Calculate averages
    if (summary.totalImpressions > 0) {
        summary.avgCTR = (summary.totalClicks / summary.totalImpressions) * 100;
        summary.avgCPM = (summary.totalSpend / summary.totalImpressions) * 1000;
    }
    if (summary.totalClicks > 0) {
        summary.avgCPC = summary.totalSpend / summary.totalClicks;
    }
    if (summary.totalSpend > 0) {
        summary.overallROAS = summary.totalConversionValue / summary.totalSpend;
    }

    // Round values
    summary.totalSpend = Math.round(summary.totalSpend * 100) / 100;
    summary.avgCTR = Math.round(summary.avgCTR * 100) / 100;
    summary.avgCPC = Math.round(summary.avgCPC * 100) / 100;
    summary.avgCPM = Math.round(summary.avgCPM * 100) / 100;
    summary.overallROAS = Math.round(summary.overallROAS * 100) / 100;

    return summary;
}

export default { parseExcel };
