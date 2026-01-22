/**
 * Sample LinkedIn Ads data structure
 * This file creates a sample Excel file for testing the parser
 */

export const linkedInAdsData = [
    {
        'Campaign Name': 'B2B Lead Gen - Decision Makers',
        'Campaign Group': 'Q1 Lead Generation',
        'Total Spent': 3500.00,
        'Impressions': 45000,
        'Clicks': 680,
        'Click Rate': '1.51%',
        'Average CPC': 5.15,
        'Lead Form Opens': 125,
        'Conversion Value': 12500.00
    },
    {
        'Campaign Name': 'Thought Leadership - Whitepaper',
        'Campaign Group': 'Content Marketing',
        'Total Spent': 2100.00,
        'Impressions': 62000,
        'Clicks': 520,
        'Click Rate': '0.84%',
        'Average CPC': 4.04,
        'Lead Form Opens': 85,
        'Conversion Value': 6800.00
    },
    {
        'Campaign Name': 'Event Promotion - Webinar',
        'Campaign Group': 'Events 2024',
        'Total Spent': 1850.50,
        'Impressions': 38000,
        'Clicks': 425,
        'Click Rate': '1.12%',
        'Average CPC': 4.35,
        'Lead Form Opens': 145,
        'Conversion Value': 8700.00
    },
    {
        'Campaign Name': 'Brand Awareness - Tech Industry',
        'Campaign Group': 'Brand Building',
        'Total Spent': 4200.00,
        'Impressions': 185000,
        'Clicks': 1250,
        'Click Rate': '0.68%',
        'Average CPC': 3.36,
        'Lead Form Opens': 42,
        'Conversion Value': 2520.00
    },
    {
        'Campaign Name': 'Recruitment - Senior Engineers',
        'Campaign Group': 'Talent Acquisition',
        'Total Spent': 2800.00,
        'Impressions': 28000,
        'Clicks': 380,
        'Click Rate': '1.36%',
        'Average CPC': 7.37,
        'Lead Form Opens': 65,
        'Conversion Value': 5200.00
    }
];

export const expectedLinkedInSummary = {
    totalCampaigns: 5,
    totalSpend: 14450.50,
    totalImpressions: 358000,
    totalClicks: 3255,
    totalConversions: 462,
    totalConversionValue: 35720.00
};
