/**
 * Sample Meta (Facebook) Ads data structure
 * This file creates a sample Excel file for testing the parser
 */

export const metaAdsData = [
    {
        'Campaign name': 'Summer Sale 2024',
        'Ad set name': 'Lookalike - US',
        'Ad name': 'Video Ad 1',
        'Amount spent (USD)': 1250.50,
        'Impressions': 150000,
        'Link clicks': 3200,
        'CTR (link click-through rate)': '2.13%',
        'Cost per link click': 0.39,
        'CPM': 8.34,
        'Purchases': 45,
        'Purchase conversion value': 4500.00,
        'Purchase ROAS': 3.60,
        'Frequency': 2.5
    },
    {
        'Campaign name': 'Summer Sale 2024',
        'Ad set name': 'Interest - Fashion',
        'Ad name': 'Carousel Ad 1',
        'Amount spent (USD)': 875.25,
        'Impressions': 95000,
        'Link clicks': 1800,
        'CTR (link click-through rate)': '1.89%',
        'Cost per link click': 0.49,
        'CPM': 9.21,
        'Purchases': 28,
        'Purchase conversion value': 2800.00,
        'Purchase ROAS': 3.20,
        'Frequency': 1.8
    },
    {
        'Campaign name': 'Brand Awareness Q1',
        'Ad set name': 'Broad - 18-45',
        'Ad name': 'Static Image 1',
        'Amount spent (USD)': 500.00,
        'Impressions': 200000,
        'Link clicks': 1500,
        'CTR (link click-through rate)': '0.75%',
        'Cost per link click': 0.33,
        'CPM': 2.50,
        'Purchases': 12,
        'Purchase conversion value': 960.00,
        'Purchase ROAS': 1.92,
        'Frequency': 3.2
    },
    {
        'Campaign name': 'Retargeting - Cart Abandoners',
        'Ad set name': 'Website Visitors 7d',
        'Ad name': 'Dynamic Product Ad',
        'Amount spent (USD)': 325.75,
        'Impressions': 45000,
        'Link clicks': 980,
        'CTR (link click-through rate)': '2.18%',
        'Cost per link click': 0.33,
        'CPM': 7.24,
        'Purchases': 22,
        'Purchase conversion value': 2640.00,
        'Purchase ROAS': 8.11,
        'Frequency': 4.1
    },
    {
        'Campaign name': 'New Arrivals Launch',
        'Ad set name': 'Lookalike - Purchasers',
        'Ad name': 'Collection Ad',
        'Amount spent (USD)': 1100.00,
        'Impressions': 120000,
        'Link clicks': 2850,
        'CTR (link click-through rate)': '2.38%',
        'Cost per link click': 0.39,
        'CPM': 9.17,
        'Purchases': 38,
        'Purchase conversion value': 4180.00,
        'Purchase ROAS': 3.80,
        'Frequency': 2.1
    }
];

export const expectedMetaSummary = {
    totalCampaigns: 5,
    totalSpend: 4051.50,
    totalImpressions: 610000,
    totalClicks: 10330,
    totalConversions: 145,
    totalConversionValue: 15080.00
};
