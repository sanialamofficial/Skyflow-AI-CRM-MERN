import Lead from "../models/Lead.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

export const getLeads = asyncHandler(async (req, res) => {
  const { status, priority, source, search } = req.query;
  const filter = { owner: req.user._id };

  if (status && status !== "all") filter.status = status;
  if (priority && priority !== "all") filter.priority = priority;
  if (source && source !== "all") filter.source = source;
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [{ name: regex }, { email: regex }, { company: regex }];
  }

  const leads = await Lead.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, count: leads.length, data: leads });
});

export const getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, owner: req.user._id });
  if (!lead) throw new ApiError(404, "Lead not found");
  res.json({ success: true, data: lead });
});

export const createLead = asyncHandler(async (req, res) => {
  const lead = await Lead.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, data: lead });
});

export const updateLead = asyncHandler(async (req, res) => {
  const { owner, ...updates } = req.body;
  const lead = await Lead.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!lead) throw new ApiError(404, "Lead not found");
  res.json({ success: true, data: lead });
});

export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!lead) throw new ApiError(404, "Lead not found");
  res.json({ success: true, message: "Lead deleted" });
});

export const bulkDeleteLeads = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, "Provide an array of lead IDs to delete");
  }
  const result = await Lead.deleteMany({ _id: { $in: ids }, owner: req.user._id });
  res.json({ success: true, deletedCount: result.deletedCount });
});

export const reorderLeads = asyncHandler(async (req, res) => {
  const { updates } = req.body;
  if (!Array.isArray(updates)) {
    throw new ApiError(400, "Updates must be an array");
  }
  await Promise.all(
    updates.map((item) =>
      Lead.updateOne(
        { _id: item.id, owner: req.user._id },
        { status: item.status, order: item.order }
      )
    )
  );
  res.json({ success: true, message: "Pipeline order updated" });
});
