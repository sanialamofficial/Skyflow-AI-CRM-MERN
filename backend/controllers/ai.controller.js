import Lead from "../models/Lead.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import {
  generateLeadSummary,
  generateEmail,
  generateSalesInsights,
  isAIConfigured,
  getModelName,
} from "../services/ai.service.js";

const resolveLead = async (req) => {
  if (req.body.leadId) {
    const lead = await Lead.findOne({ _id: req.body.leadId, owner: req.user._id });
    if (!lead) throw new ApiError(404, "Lead not found");
    return { lead, persisted: true };
  }
  if (req.body.lead) {
    return { lead: req.body.lead, persisted: false };
  }
  throw new ApiError(400, "Provide leadId or lead object");
};

export const getAIStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    configured: isAIConfigured(),
    model: getModelName(),
  });
});

export const leadSummary = asyncHandler(async (req, res) => {
  const { lead, persisted } = await resolveLead(req);
  const result = await generateLeadSummary(lead);

  if (persisted) {
    lead.aiSummary = result.summary;
    lead.aiRiskScore = result.riskScore;
    await lead.save();
  }

  res.json({ success: true, data: result });
});

export const generateEmailDraft = asyncHandler(async (req, res) => {
  const { lead } = await resolveLead(req);
  const { purpose, tone } = req.body;
  const result = await generateEmail({
    lead,
    sender: { name: req.user.name, company: req.user.company },
    purpose,
    tone,
  });
  res.json({ success: true, data: result });
});

export const salesInsights = asyncHandler(async (req, res) => {
  let stats = req.body.stats;
  if (!stats) {
    const leads = await Lead.find({ owner: req.user._id });
    const stages = { new: 0, qualified: 0, proposal: 0, won: 0, lost: 0 };
    let totalPipelineValue = 0;
    let wonValue = 0;
    leads.forEach((l) => {
      stages[l.status] = (stages[l.status] || 0) + 1;
      totalPipelineValue += l.value || 0;
      if (l.status === "won") wonValue += l.value || 0;
    });
    const closed = stages.won + stages.lost;
    stats = {
      totalLeads: leads.length,
      totalPipelineValue,
      wonValue,
      winRate: closed ? Math.round((stages.won / closed) * 100) : 0,
      stages,
    };
  }

  const result = await generateSalesInsights(stats);
  res.json({ success: true, data: result });
});
