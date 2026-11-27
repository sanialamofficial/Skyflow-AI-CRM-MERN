import { GoogleGenAI, Type } from "@google/genai";
import { ApiError } from "../utils/apiError.js";

let client = null;

const getClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(503, "Google Gemini AI is not configured. Add GEMINI_API_KEY in .env.");
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
};

export const getModelName = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";
export const isAIConfigured = () => Boolean(process.env.GEMINI_API_KEY);

const generateJSON = async (prompt, responseSchema) => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: getModelName(),
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
      },
    });
    return JSON.parse(response.text);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.error("[Gemini Error]", err);
    throw new ApiError(502, "Failed to generate AI response from Google Gemini");
  }
};

export const generateLeadSummary = async (lead) => {
  const prompt = `You are a B2B sales analyst inside an AI CRM. Analyze this lead and return a concise executive summary, deal risk score (0-100 where 100 is highest risk of losing), suggested priority, and the single next best action.
Lead Details:
- Name: ${lead.name}
- Company: ${lead.company || "N/A"}
- Email: ${lead.email || "N/A"}
- Stage: ${lead.status}
- Value: $${lead.value || 0}
- Priority: ${lead.priority}
- Source: ${lead.source || "Unknown"}
- Notes: ${lead.notes || "No notes provided"}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "2-3 sentence executive overview" },
      riskScore: { type: Type.INTEGER, description: "0 to 100 integer risk score" },
      suggestedPriority: { type: Type.STRING, enum: ["low", "medium", "high"] },
      nextBestAction: { type: Type.STRING, description: "One concrete next action" },
    },
    required: ["summary", "riskScore", "suggestedPriority", "nextBestAction"],
  };

  return generateJSON(prompt, schema);
};

export const generateEmail = async ({ lead, sender, purpose = "follow-up", tone = "professional" }) => {
  const prompt = `You are a senior B2B sales representative writing an email on behalf of ${sender.name} from ${sender.company || "our team"}.
Recipient: ${lead.name} at ${lead.company || "their company"} (Stage: ${lead.status}, Deal Value: $${lead.value || 0}).
Notes: ${lead.notes || "None"}
Purpose: ${purpose}
Tone: ${tone}
Keep the email body under 160 words, clear, personalized, and formatted with line breaks.`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      subject: { type: Type.STRING },
      body: { type: Type.STRING },
    },
    required: ["subject", "body"],
  };

  return generateJSON(prompt, schema);
};

export const generateSalesInsights = async (stats) => {
  const prompt = `You are a Revenue Operations advisor. Analyze these live CRM pipeline metrics and return a health score (0-100), a one-sentence headline, 3-4 data-driven observations, and 3-4 prioritized recommendations.
Pipeline Metrics:
${JSON.stringify(stats, null, 2)}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      headline: { type: Type.STRING },
      healthScore: { type: Type.INTEGER },
      insights: { type: Type.ARRAY, items: { type: Type.STRING } },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["headline", "healthScore", "insights", "recommendations"],
  };

  return generateJSON(prompt, schema);
};
