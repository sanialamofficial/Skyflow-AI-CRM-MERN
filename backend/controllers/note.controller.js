import Note from "../models/Note.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

export const getNotes = asyncHandler(async (req, res) => {
  const { lead, contact, search } = req.query;
  const filter = { owner: req.user._id };

  if (lead) filter.lead = lead;
  if (contact) filter.contact = contact;
  if (search) filter.content = new RegExp(search, "i");

  const notes = await Note.find(filter)
    .populate("lead", "name company")
    .populate("contact", "name company")
    .sort({ pinned: -1, createdAt: -1 });

  res.json({ success: true, count: notes.length, data: notes });
});

export const createNote = asyncHandler(async (req, res) => {
  if (!req.body.content) throw new ApiError(400, "Note content is required");
  const note = await Note.create({
    content: req.body.content,
    lead: req.body.lead || null,
    contact: req.body.contact || null,
    pinned: Boolean(req.body.pinned),
    owner: req.user._id,
  });
  const populated = await note.populate([
    { path: "lead", select: "name company" },
    { path: "contact", select: "name company" },
  ]);
  res.status(201).json({ success: true, data: populated });
});

export const updateNote = asyncHandler(async (req, res) => {
  const { owner, ...updates } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  )
    .populate("lead", "name company")
    .populate("contact", "name company");
  if (!note) throw new ApiError(404, "Note not found");
  res.json({ success: true, data: note });
});

export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!note) throw new ApiError(404, "Note not found");
  res.json({ success: true, message: "Note deleted" });
});
