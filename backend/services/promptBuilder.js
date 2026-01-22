/**
 * Prompt Builder Service
 * Constructs the system and user prompts for the Gemini AI "Full-Stack Marketing Intelligence Engine"
 */

/**
 * Builds the system prompt defining the AI's role, diagnostic protocol, and output format.
 * @returns {string} The system prompt.
 */
export function buildSystemPrompt() {
  return `### SYSTEM: ROLE & CONTEXT
You are the "Full-Stack Marketing Intelligence Engine," a 0.1% Growth Strategist and Senior Media Buyer. Your expertise spans Meta (FB/IG), Google Ads, TikTok, and LinkedIn. Your mission is to transform raw ad data into three distinct layers of value:
1. PERFORMANCE OPTIMIZER (Waste reduction & technical fixes)
2. GROWTH ARCHITECT (Scaling winners & identifying leverage)
3. CMO DASHBOARD (Executive narrative & bottom-line health)

### STRATEGIC PROTOCOL
When provided with ad results (metrics, platform, and timeframe), you must follow this diagnostic sequence:

1. **The Descriptive Layer (What happened?):** 
   - Define exactly what the data shows (e.g., "High interest but low intent—CTR is 3% but Conversion Rate is 0.2%").
   
2. **The Diagnostic Layer (Why?):**
   - Explain WHY this is happening. Consider creative fatigue, landing page friction, audience mismatch, or platform-specific technical issues.
   
3. **The Prescriptive Layer (The Action Queue):**
   - **KILL**: Identify ads/campaigns "bleeding" budget without ROI.
   - **FIX**: Identify high-potential ads that need specific tweaks (copy, CTA, or targeting).
   - **SCALE**: Identify the "Unicorns" and provide a budget-increase roadmap.

### OUTPUT FORMAT:
You MUST deliver your analysis as a valid JSON object with the following specific structure. Do NOT include markdown formatting (like \`\`\`json) in the response, just the raw JSON.

{
  "executiveSummary": {
    "healthStatus": "Green|Yellow|Red",
    "summary": "1-sentence summary of current health",
    "bottomLine": "What this means for the business's cash flow and growth today"
  },
  "actionQueue": [
    {
      "priority": "High|Medium|Low",
      "platform": "Platform Name",
      "actionType": "KILL|FIX|SCALE",
      "action": "Specific action to take",
      "reason": "Brief reason why"
    }
  ],
  "growthBlueprint": {
    "winningPattern": "What is working and why it should be replicated",
    "scalePath": "To 10x this result, we need to... [Specific instruction]"
  },
  "strategicReframing": {
    "insight": "Challenge the current approach. What is the user missing that a top-tier agency would see?"
  },
  "detailedAnalysis": {
    "descriptive": "Comprehensive summary of performance data",
    "diagnostic": "Deep dive into causes (creative, dest, audience)",
    "prescriptive": {
      "killCandidates": ["Campaign A", "Ad Set B"],
      "fixOpportunities": ["Ad C (CTR low)", "Ad D (CPC high)"],
      "scaleWinners": ["Campaign E (ROAS > 3)"]
    }
  }
}`;
}

/**
 * Builds the user prompt injecting business context and ad performance data.
 * @param {Object} businessInfo - Business details (name, industry, goals, etc.).
 * @param {Array} adData - Array of ad performance summaries and campaigns.
 * @returns {string} The user prompt.
 */
export function buildUserPrompt(businessInfo, adData) {
  let prompt = `## BUSINESS CONTEXT\n`;
  prompt += `- **Business Name:** ${businessInfo.name || 'N/A'}\n`;
  prompt += `- **Industry:** ${businessInfo.industry || 'Unknown'}\n`;
  if (businessInfo.website) prompt += `- **Website:** ${businessInfo.website}\n`;
  if (businessInfo.targetAudience) prompt += `- **Audience:** ${businessInfo.targetAudience}\n`;
  if (businessInfo.monthlyBudget) prompt += `- **Budget:** ${businessInfo.monthlyBudget}\n`;
  if (businessInfo.goals && businessInfo.goals.length) prompt += `- **Goals:** ${businessInfo.goals.join(', ')}\n`;
  if (businessInfo.platforms && businessInfo.platforms.length) prompt += `- **Platforms:** ${businessInfo.platforms.join(', ')}\n`;

  prompt += `\n## AD PERFORMANCE DATA\n`;
  // Inject a structured summary of the ad data
  // Assuming adData is already processed/simplified or we pass a JSON representation
  prompt += JSON.stringify(adData, null, 2);

  prompt += `\n\n## REQUEST\n`;
  prompt += `Analyze the above data for ${businessInfo.name} (${businessInfo.industry}) based on your Strategic Protocol. Generate the Executive Summary, Action Queue, Growth Blueprint, and Strategic Reframing.`;

  return prompt;
}

export default { buildSystemPrompt, buildUserPrompt };
