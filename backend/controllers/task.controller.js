import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

export const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, relatedLead } = req.query;
  const filter = { owner: req.user._id };

  if (status && status !== "all") filter.status = status;
  if (priority && priority !== "all") filter.priority = priority;
  if (relatedLead) filter.relatedLead = relatedLead;

  const tasks = await Task.find(filter)
    .populate("relatedLead", "name company")
    .populate("relatedContact", "name company")
    .sort({ dueDate: 1 });

  res.json({ success: true, count: tasks.length, data: tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user._id });
  const populated = await task.populate([
    { path: "relatedLead", select: "name company" },
    { path: "relatedContact", select: "name company" },
  ]);
  res.status(201).json({ success: true, data: populated });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { owner, ...updates } = req.body;
  if (updates.status === "completed" && !updates.completedAt) {
    updates.completedAt = new Date();
  } else if (updates.status && updates.status !== "completed") {
    updates.completedAt = null;
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  )
    .populate("relatedLead", "name company")
    .populate("relatedContact", "name company");

  if (!task) throw new ApiError(404, "Task not found");
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!task) throw new ApiError(404, "Task not found");
  res.json({ success: true, message: "Task deleted" });
});
