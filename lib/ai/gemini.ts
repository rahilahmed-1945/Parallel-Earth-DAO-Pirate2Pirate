"use server";

import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini client. It will automatically use GEMINI_API_KEY from environment variables if not provided.
// Since the environment variable might be loaded differently in dev, we explicitly pass it if available.
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI(apiKey ? { apiKey } : {});

const MODEL_NAME = 'gemini-2.5-flash';

// Helper to format common instructions for structured outputs
const BASE_INSTRUCTIONS = `
You are an advanced AI Governance Intelligence layer for a DAO (Decentralized Autonomous Organization) simulator.
Respond concisely and format your output clearly using markdown. Avoid overly verbose introductions.
`;

/**
 * Generates an automated, lightweight summary analyzing a proposal's basic impacts.
 */
export async function analyzeProposal(proposalDescription: string, treasury: number, participation: number) {
  if (!apiKey) return { error: "GEMINI_API_KEY is not configured." };

  const prompt = `
Analyze the following DAO proposal. Provide a rapid assessment of:
1. Treasury Impact (Current Treasury: $${treasury.toLocaleString()})
2. Participation Impact (Current: ${(participation * 100).toFixed(1)}%)
3. Inequality Impact (Gini)
4. Centralization Risk

Proposal Context:
${proposalDescription}

Format your response as a short, punchy markdown summary with bullet points.
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: BASE_INSTRUCTIONS,
        temperature: 0.3,
      }
    });
    return { content: response.text };
  } catch (error: any) {
    console.error("Gemini analyzeProposal Error:", error);
    if (error?.status === 429 || error?.message?.toLowerCase().includes('quota') || error?.message?.includes('429')) {
      return { error: "Gemini quota temporarily exceeded. Please retry shortly." };
    }
    return { error: error.message || "Failed to analyze proposal" };
  }
}

/**
 * Generates an explanation of recent state changes in the DAO.
 */
export async function generateGovernanceExplanation(stateChanges: string) {
  if (!apiKey) return { error: "GEMINI_API_KEY is not configured." };

  const prompt = `
Translate these complex DAO state changes into a plain-English narrative for non-technical stakeholders.

State Changes:
${stateChanges}

Explain what happened, why the DAO state shifted, and what it means for the community.
Keep it under 3 short paragraphs.
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: BASE_INSTRUCTIONS,
        temperature: 0.5,
      }
    });
    return { content: response.text };
  } catch (error: any) {
    console.error("Gemini generateGovernanceExplanation Error:", error);
    if (error?.status === 429 || error?.message?.toLowerCase().includes('quota') || error?.message?.includes('429')) {
      return { error: "Gemini quota temporarily exceeded. Please retry shortly." };
    }
    return { error: error.message || "Failed to generate explanation" };
  }
}

/**
 * Simulates a debate between 3 distinct AI Personas regarding a proposal.
 */
export async function generateAIDebate(proposalDescription: string) {
  if (!apiKey) return { error: "GEMINI_API_KEY is not configured." };

  const prompt = `
Simulate a debate regarding the following DAO proposal among six distinct AI personas:
1. **Economist AI**: Focuses strictly on ROI, treasury sustainability, and token velocity.
2. **Security AI**: Focuses on protocol safety, attack vectors, and governance centralization risks.
3. **Citizen Welfare AI**: Focuses on public goods, long-term community health, and fairness.
4. **Market AI**: Focuses on token price impact, liquidity, and broader crypto market perception.
5. **Climate AI**: Focuses on network energy consumption, carbon footprint, and digital sustainability.
6. **Infrastructure AI**: Focuses on scalability, technical debt, and developer friction.

Proposal:
${proposalDescription}

Provide exactly one short paragraph per persona expressing their critical viewpoint on the proposal.
Use this exact format:
### Economist AI
[Argument]

### Security AI
[Argument]

### Citizen Welfare AI
[Argument]

### Market AI
[Argument]

### Climate AI
[Argument]

### Infrastructure AI
[Argument]
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: BASE_INSTRUCTIONS,
        temperature: 0.7,
      }
    });
    return { content: response.text };
  } catch (error: any) {
    console.error("Gemini generateAIDebate Error:", error);
    if (error?.status === 429 || error?.message?.toLowerCase().includes('quota') || error?.message?.includes('429')) {
      return { error: "Gemini quota temporarily exceeded. Please retry shortly." };
    }
    return { error: error.message || "Failed to generate debate" };
  }
}

/**
 * Predicts long-term outcomes and societal tradeoffs of a governance decision.
 */
export async function predictGovernanceOutcome(proposalDescription: string) {
  if (!apiKey) return { error: "GEMINI_API_KEY is not configured." };

  const prompt = `
Act as a predictive modeling engine for a DAO civilization.
Based on the following proposal, forecast the long-term governance and societal outcomes if it is executed.

Proposal:
${proposalDescription}

Provide:
- **Short-term consequence** (0-3 months)
- **Long-term consequence** (1-3 years)
- **Societal Tradeoff** (What does the DAO gain vs. sacrifice?)

Format cleanly with markdown bolding. Be decisive and highly specific in your predictions.
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: BASE_INSTRUCTIONS,
        temperature: 0.6,
      }
    });
    return { content: response.text };
  } catch (error: any) {
    console.error("Gemini predictGovernanceOutcome Error:", error);
    if (error?.status === 429 || error?.message?.toLowerCase().includes('quota') || error?.message?.includes('429')) {
      return { error: "Gemini quota temporarily exceeded. Please retry shortly." };
    }
    return { error: error.message || "Failed to predict outcome" };
  }
}
