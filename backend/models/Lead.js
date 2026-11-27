import mongoose from "mongoose";

export const LEAD_STATUSES = ["new", "qualified", "proposal", "won", "lost"];
export const LEAD_PRIORITIES = ["low", "medium", "high"];

const leadSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: [true, "Lead name is required"], trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    status: { type: String, enum: LEAD_STATUSES, default: "new", index: true },
    priority: { type: String, enum: LEAD_PRIORITIES, default: "medium" },
    source: { type: String, trim: true, default: "Website" },
    value: { type: Number, default: 0, min: 0 },
    order: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    aiSummary: { type: String, default: "" },
    aiRiskScore: { type: Number, min: 0, max: 100, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Lead", leadSchema);
