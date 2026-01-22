/**
 * Sample Google Ads data structure
 * This file creates a sample Excel file for testing the parser
 */

export const googleAdsData = [
    {
        'Campaign': 'Search - Brand Keywords',
        'Ad group': 'Brand Exact Match',
        'Ad': 'Brand Ad 1',
        'Cost': '$2,450.00',
        'Impr.': 85000,
        'Clicks': 12500,
        'CTR': '14.71%',
        'Avg. CPC': '$0.20',
        'Conversions': 380,
        'Conv. value': '$19,000.00'
    },
    {
        'Campaign': 'Search - Competitor Keywords',
        'Ad group': 'Competitor A',
        'Ad': 'Competitor Comparison Ad',
        'Cost': '$1,875.50',
        'Impr.': 42000,
        'Clicks': 2100,
        'CTR': '5.00%',
        'Avg. CPC': '$0.89',
        'Conversions': 45,
        'Conv. value': '$3,150.00'
    },
    {
        'Campaign': 'Display - Remarketing',
        'Ad group': 'All Visitors 30d',
        'Ad': 'Display Banner 300x250',
        'Cost': '$650.25',
        'Impr.': 250000,
        'Clicks': 1250,
        'CTR': '0.50%',
        'Avg. CPC': '$0.52',
        'Conversions': 28,
        'Conv. value': '$1,680.00'
    },
    {
        'Campaign': 'Shopping - All Products',
        'Ad group': 'Electronics',
        'Ad': 'Product Listing 1',
        'Cost': '$3,200.00',
        'Impr.': 180000,
        'Clicks': 8500,
        'CTR': '4.72%',
        'Avg. CPC': '$0.38',
        'Conversions': 210,
        'Conv. value': '$21,000.00'
    },
    {
        'Campaign': 'Performance Max',
        'Ad group': 'Asset Group 1',
        'Ad': 'PMax Creative',
        'Cost': '$1,500.00',
        'Impr.': 320000,
        'Clicks': 4800,
        'CTR': '1.50%',
        'Avg. CPC': '$0.31',
        'Conversions': 95,
        'Conv. value': '$7,600.00'
    },
    {
        'Campaign': 'YouTube - Product Demo',
        'Ad group': 'In-Stream Skippable',
        'Ad': 'Demo Video 30s',
        'Cost': '$980.00',
        'Impr.': 150000,
        'Clicks': 2200,
        'CTR': '1.47%',
        'Avg. CPC': '$0.45',
        'Conversions': 18,
        'Conv. value': '$1,440.00'
    }
];

export const expectedGoogleSummary = {
    totalCampaigns: 6,
    totalSpend: 10655.75,
    totalImpressions: 1027000,
    totalClicks: 31350,
    totalConversions: 776,
    totalConversionValue: 53870.00
};
