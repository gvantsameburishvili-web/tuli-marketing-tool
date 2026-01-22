import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Sleep utility for retry delays
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Analyzes advertising data using the Gemini AI model.
 * Implements the "Full-Stack Marketing Intelligence Engine" framework.
 * 
 * @param {Object} businessInfo - Information about the business (name, industry, goals, etc.)
 * @param {Array} adData - Array of ad performance records from the uploaded Excel file
 * @param {Object} options - Optional configuration { maxRetries: number, retryDelayMs: number }
 * @returns {Promise<Object>} - Structured analysis result with Descriptive, Diagnostic, and Prescriptive insights
 */
export const analyzeAdData = async (businessInfo, adData, options = {}) => {
  const maxRetries = options.maxRetries || 3;
  const baseDelay = options.retryDelayMs || 2000;

  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Select the model - gemini-2.0-flash is fast and capable for this task
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" });

      // Construct the prompt
      const prompt = `
        You are Thuli, an expert AI Digital Marketing Analyst. Your task is to analyze the provided advertising data for a specific business and generate insights using the "Full-Stack Marketing Intelligence Engine" framework.

        ### Business Information:
        ${JSON.stringify(businessInfo, null, 2)}

        ### Ad Performance Data:
        ${JSON.stringify(adData.slice(0, 50), null, 2)} 
        (Note: Analyzing the first 50 rows to ensure prompt limits. If this is a summary, treat it as representative.)

        ### Analysis Framework:
        Please provide the analysis in the following three layers:

        1. **Descriptive Analysis (What happened?)**:
           - Summarize key performance metrics (Impressions, Clicks, conversions, ROAS, etc.).
           - Identify the top-performing and underperforming campaigns/ad sets.

        2. **Diagnostic Analysis (Why did it happen?)**:
           - Explain the *reasons* behind the performance.
           - Look for patterns in creative, audience targeting, placements, or copy.
           - Identify bottlenecks (e.g., high CTR but low conversion rate).

        3. **Prescriptive Analysis (What to do next - KILL/FIX/SCALE)**:
           - **KILL**: specific ads or campaigns that are wasting budget and should be stopped immediately.
           - **FIX**: Ads that show potential but need optimization (e.g., improve landing page, tweak copy).
           - **SCALE**: High-performing ads that should receive more budget.

        ### Output Format:
        You MUST return the result as a raw JSON object (no markdown formatting like \`\`\`json) with the following structure:
        {
          "descriptive": {
            "summary": "String",
            "key_metrics": { "metric_name": "value" },
            "highlights": ["String", "String"]
          },
          "diagnostic": {
            "insights": ["String", "String"],
            "reasons": ["String", "String"]
          },
          "prescriptive": {
            "kill": ["String reason 1", "String reason 2"],
            "fix": ["String recommendation 1", "String recommendation 2"],
            "scale": ["String strategy 1", "String strategy 2"]
          }
        }
      `;

      // Generate content
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Clean up the response if it contains markdown code blocks
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      // Parse the JSON response
      const analysisResult = JSON.parse(cleanedText);

      return analysisResult;

    } catch (error) {
      lastError = error;

      // Check if it's a rate limit error (429)
      const isRateLimit = error.status === 429 ||
        error.message?.includes('429') ||
        error.message?.includes('quota') ||
        error.message?.includes('rate limit') ||
        error.message?.includes('Too Many Requests');

      // Check if it's an invalid API key error
      const isInvalidKey = error.status === 401 ||
        error.status === 403 ||
        error.message?.includes('API_KEY_INVALID') ||
        error.message?.includes('invalid api key') ||
        error.message?.includes('unauthorized');

      if (isInvalidKey) {
        // Don't retry for invalid API key
        console.error("Invalid API key error:", error.message);
        throw new Error(`Invalid API key: ${error.message}`);
      }

      if (isRateLimit && attempt < maxRetries) {
        // Extract retry delay from error if available
        let retryDelay = baseDelay * Math.pow(2, attempt - 1); // Exponential backoff

        // Try to parse the suggested retry delay from the error
        const retryMatch = error.message?.match(/retry in (\d+\.?\d*)s/i);
        if (retryMatch) {
          retryDelay = Math.ceil(parseFloat(retryMatch[1]) * 1000) + 500; // Add 500ms buffer
        }

        console.log(`Rate limit hit. Retrying in ${retryDelay}ms (attempt ${attempt}/${maxRetries})...`);
        await sleep(retryDelay);
        continue;
      }

      // For non-retryable errors or max retries exceeded
      console.error("Error in Gemini analysis:", error);
      throw new Error(`Failed to analyze data with Gemini: ${error.message}`);
    }
  }

  // This should only be reached if all retries fail
  throw new Error(`Failed to analyze data after ${maxRetries} attempts: ${lastError?.message}`);
};

/**
 * Returns mock analysis data for fallback when API is rate-limited
 * @param {string} businessName 
 */
export const getMockAnalysis = (businessName) => {
  return {
    executiveSummary: {
      healthScore: 78,
      overview: `Analysis for ${businessName}: Strong performance in retargeting campaigns, though top-of-funnel reach is currently limited. CPC is well within benchmarks.`,
      keyMetrics: [
        { label: "ROI", value: "3.7x", trend: 12 },
        { label: "ROAS", value: "4.2x", trend: 8 },
        { label: "CPA", value: "$45", trend: -5 },
        { label: "CTR", value: "1.69%", trend: 15 }
      ]
    },
    actionQueue: [
      { type: "KILL", title: "Pause 'Broad_Interest_V1'", description: "CPA is 2x above target ($90 vs $45). Budget is being wasted." },
      { type: "FIX", title: "Refresh 'Remarketing_Core' Creative", description: "Frequency is >4.5, indicating ad fatigue. Refresh visuals." },
      { type: "SCALE", title: "Scale 'Lookalike_1%'", description: "ROAS is 5.2x. Increase daily budget by 20% every 3 days." }
    ],
    growthBlueprint: [
      { phase: "Stabilize", timeline: "Week 1", strategy: "Cut bleeding campaigns and consolidate budget into top 3 ad sets." },
      { phase: "Scale", timeline: "Week 2", strategy: "Launch new video creatives to test horizontal scaling." }
    ],
    strategicReframing: {
      vision: "Shift focus from broad awareness to high-intent retargeting to maximize immediate ROAS."
    }
  };
};
