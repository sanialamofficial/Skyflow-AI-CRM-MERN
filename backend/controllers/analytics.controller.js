import Lead from "../models/Lead.js";
import Contact from "../models/Contact.js";
import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getLast6Months = () => {
  const months = [];
  const now = new Date();
  const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: labels[d.getMonth()],
      leads: 0,
      revenue: 0,
    });
  }
  return months;
};

export const getOverview = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const [leads, totalContacts, openTasks] = await Promise.all([
    Lead.find({ owner }),
    Contact.countDocuments({ owner }),
    Task.countDocuments({ owner, status: { $ne: "completed" } }),
  ]);

  const stageNames = ["new", "qualified", "proposal", "won", "lost"];
  const pipeline = {};
  stageNames.forEach((s) => (pipeline[s] = { count: 0, value: 0 }));

  const sourceMap = {};
  let totalPipelineValue = 0;
  let wonValue = 0;

  leads.forEach((lead) => {
    const val = lead.value || 0;
    if (pipeline[lead.status]) {
      pipeline[lead.status].count += 1;
      pipeline[lead.status].value += val;
    }
    totalPipelineValue += val;
    if (lead.status === "won") wonValue += val;

    const src = lead.source || "Other";
    sourceMap[src] = (sourceMap[src] || 0) + 1;
  });

  const closedCount = pipeline.won.count + pipeline.lost.count;
  const winRate = closedCount ? Math.round((pipeline.won.count / closedCount) * 100) : 0;

  const trend = getLast6Months();
  const trendMap = Object.fromEntries(trend.map((m) => [m.key, m]));
  leads.forEach((lead) => {
    const d = new Date(lead.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (trendMap[key]) {
      trendMap[key].leads += 1;
      if (lead.status === "won") trendMap[key].revenue += lead.value || 0;
    }
  });

  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 6)
    .map((l) => ({
      _id: l._id,
      name: l.name,
      company: l.company,
      status: l.status,
      value: l.value,
      updatedAt: l.updatedAt,
    }));

  const topOpenDeals = leads
    .filter((l) => !["won", "lost"].includes(l.status))
    .sort((a, b) => (b.value || 0) - (a.value || 0))
    .slice(0, 5);

  const sources = Object.entries(sourceMap).map(([name, value]) => ({ name, value }));

  res.json({
    success: true,
    data: {
      stats: {
        totalLeads: leads.length,
        totalPipelineValue,
        wonValue,
        winRate,
        totalContacts,
        openTasks,
      },
      pipeline,
      trend,
      sources,
      recentLeads,
      topOpenDeals,
    },
  });
});
