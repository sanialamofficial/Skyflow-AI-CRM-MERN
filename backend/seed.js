import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Lead from "./models/Lead.js";
import Contact from "./models/Contact.js";
import Note from "./models/Note.js";
import Task from "./models/Task.js";

const seed = async () => {
  await connectDB();

  const demoEmail = "alex@aicrm.io";
  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    user = await User.create({
      name: "Alex Rivera",
      email: demoEmail,
      password: "Password@123",
      company: "SkyLine Revenue Co.",
      role: "owner",
    });
  }

  await Promise.all([
    Lead.deleteMany({ owner: user._id }),
    Contact.deleteMany({ owner: user._id }),
    Note.deleteMany({ owner: user._id }),
    Task.deleteMany({ owner: user._id }),
  ]);

  const now = Date.now();
  const day = 86400000;

  const leads = await Lead.insertMany([
    { owner: user._id, name: "Jordan Blake", company: "Northstar Logistics", email: "jordan@northstar.io", phone: "+1 555-0101", status: "proposal", priority: "high", source: "Referral", value: 24000, order: 0, notes: "Requested annual contract pricing and SSO support.", createdAt: new Date(now - 5 * day) },
    { owner: user._id, name: "Maya Lin", company: "CloudScale Labs", email: "maya@cloudscale.dev", phone: "+1 555-0102", status: "qualified", priority: "high", source: "Website", value: 18500, order: 0, notes: "Technical demo completed; waiting on VP sign-off.", createdAt: new Date(now - 12 * day) },
    { owner: user._id, name: "Liam O'Connor", company: "Apex Roofing Group", email: "liam@apexroofing.com", phone: "+1 555-0103", status: "won", priority: "medium", source: "LinkedIn", value: 32000, order: 0, notes: "Signed 12-month enterprise plan.", createdAt: new Date(now - 25 * day) },
    { owner: user._id, name: "Sophia Patel", company: "BrightMed Clinics", email: "sophia@brightmed.org", phone: "+1 555-0104", status: "new", priority: "high", source: "Outbound", value: 15000, order: 0, notes: "Interested in multi-branch CRM rollout.", createdAt: new Date(now - 2 * day) },
    { owner: user._id, name: "Ethan Brooks", company: "Metro Builders", email: "ethan@metrobuilders.co", phone: "+1 555-0105", status: "lost", priority: "low", source: "Website", value: 9500, order: 0, notes: "Chose cheaper legacy tool for Q1.", createdAt: new Date(now - 45 * day) },
    { owner: user._id, name: "Chloe Kim", company: "Veloce Fintech", email: "chloe@veloce.finance", phone: "+1 555-0106", status: "won", priority: "high", source: "Referral", value: 42000, order: 1, notes: "Fast close after security review.", createdAt: new Date(now - 60 * day) },
    { owner: user._id, name: "Noah Alvarez", company: "GreenGrid Energy", email: "noah@greengrid.io", phone: "+1 555-0107", status: "proposal", priority: "medium", source: "LinkedIn", value: 21000, order: 1, notes: "Reviewing SOW with procurement.", createdAt: new Date(now - 8 * day) },
    { owner: user._id, name: "Ava Thompson", company: "Harbor Retail", email: "ava@harborretail.com", phone: "+1 555-0108", status: "new", priority: "medium", source: "Website", value: 11200, order: 1, notes: "Downloaded ROI whitepaper.", createdAt: new Date(now - 1 * day) },
  ]);

  const contacts = await Contact.insertMany([
    { owner: user._id, name: "Jordan Blake", email: "jordan@northstar.io", phone: "+1 555-0101", company: "Northstar Logistics", title: "VP of Operations", tags: ["Decision Maker", "Enterprise"], favorite: true },
    { owner: user._id, name: "Maya Lin", email: "maya@cloudscale.dev", phone: "+1 555-0102", company: "CloudScale Labs", title: "CTO", tags: ["Champion", "Technical"], favorite: true },
    { owner: user._id, name: "Sophia Patel", email: "sophia@brightmed.org", phone: "+1 555-0104", company: "BrightMed Clinics", title: "Director of Growth", tags: ["Decision Maker"], favorite: false },
    { owner: user._id, name: "Noah Alvarez", email: "noah@greengrid.io", phone: "+1 555-0107", company: "GreenGrid Energy", title: "Head of Sales", tags: ["Procurement"], favorite: false },
  ]);

  await Note.insertMany([
    { owner: user._id, content: "Jordan confirmed budget is approved for Q4. Send revised SLA by Thursday.", lead: leads[0]._id, pinned: true },
    { owner: user._id, content: "Maya loved the AI pipeline insights demo. Share security whitepaper.", lead: leads[1]._id, pinned: true },
    { owner: user._id, content: "BrightMed needs HIPAA-compliant audit logs in Phase 2.", lead: leads[3]._id, pinned: false },
  ]);

  await Task.insertMany([
    { owner: user._id, title: "Send revised annual proposal to Northstar", description: "Include 10% multi-year discount", dueDate: new Date(now - 1 * day), status: "pending", priority: "high", relatedLead: leads[0]._id },
    { owner: user._id, title: "Follow up with Maya Lin on VP sign-off", description: "Check procurement status", dueDate: new Date(now), status: "in_progress", priority: "high", relatedLead: leads[1]._id },
    { owner: user._id, title: "Discovery call with Sophia Patel", description: "Walk through multi-branch onboarding", dueDate: new Date(now + 2 * day), status: "pending", priority: "medium", relatedLead: leads[3]._id },
    { owner: user._id, title: "Send onboarding welcome kit to Apex Roofing", description: "Account handoff complete", dueDate: new Date(now - 5 * day), status: "completed", completedAt: new Date(now - 4 * day), priority: "low", relatedLead: leads[2]._id },
  ]);

  console.log(`Seed complete! Demo login -> Email: ${demoEmail} | Password: Password@123`);
  await mongoose.connection.close();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
