import React, { useEffect, useState } from "react";
import { Sparkles, Trash2, Download, Plus } from "lucide-react";
import { leadsAPI, aiAPI } from "../lib/services";

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState([]);
  const [drawerLead, setDrawerLead] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [emailDraft, setEmailDraft] = useState(null);

  const load = () => leadsAPI.list({ search, status }).then((res) => setLeads(res.data));
  useEffect(() => { load(); }, [search, status]);

  const addLead = async () => {
    const name = prompt("Lead Name:");
    if (!name) return;
    const company = prompt("Company:") || "";
    const value = Number(prompt("Deal Value ($):") || 0);
    await leadsAPI.create({ name, company, value, status: "new", priority: "medium" });
    load();
  };

  const bulkRemove = async () => {
    await leadsAPI.bulkDelete(selected);
    setSelected([]);
    load();
  };

  const exportCSV = () => {
    const headers = ["Name", "Company", "Stage", "Priority", "Source", "Value"];
    const rows = leads.map((l) => [l.name, l.company, l.status, l.priority, l.source, l.value]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "leads-export.csv";
    a.click();
  };

  const runLeadAI = async (lead) => {
    const res = await aiAPI.leadSummary(lead._id);
    setAiResult(res.data);
  };

  const runEmailAI = async (lead) => {
    const res = await aiAPI.generateEmail({ leadId: lead._id, purpose: "follow-up", tone: "friendly" });
    setEmailDraft(res.data);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Leads Management</h1>
        <div className="flex gap-2">
          {selected.length > 0 && (
            <button onClick={bulkRemove} className="flex items-center gap-1 bg-rose-600 text-white px-3 py-2 rounded-xl text-sm cursor-pointer">
              <Trash2 className="w-4 h-4" /> Delete ({selected.length})
            </button>
          )}
          <button onClick={exportCSV} className="flex items-center gap-1 border border-slate-200 bg-white px-3 py-2 rounded-xl text-sm cursor-pointer">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={addLead} className="flex items-center gap-1 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium cursor-pointer">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <input className="border border-slate-200 bg-white rounded-xl px-3 py-2 text-sm" placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {["all", "new", "qualified", "proposal", "won", "lost"].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${status === s ? "bg-sky-600 text-white" : "bg-white border border-slate-200"}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-3 w-8"></th>
              <th className="p-3">Lead</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Value</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">
                  <input type="checkbox" checked={selected.includes(lead._id)} onChange={(e) => setSelected(e.target.checked ? [...selected, lead._id] : selected.filter((id) => id !== lead._id))} />
                </td>
                <td className="p-3 font-medium cursor-pointer text-sky-700" onClick={() => { setDrawerLead(lead); setAiResult(null); setEmailDraft(null); }}>
                  {lead.name} <div className="text-xs text-slate-400">{lead.company}</div>
                </td>
                <td className="p-3 capitalize">{lead.status}</td>
                <td className="p-3 capitalize">{lead.priority}</td>
                <td className="p-3 font-semibold">${(lead.value || 0).toLocaleString()}</td>
                <td className="p-3">
                  <button onClick={() => { setDrawerLead(lead); setAiResult(null); setEmailDraft(null); }} className="text-xs text-sky-600 font-medium cursor-pointer">Open Drawer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {drawerLead && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl border-l border-slate-200 p-6 overflow-y-auto z-50 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">{drawerLead.name}</h2>
            <button onClick={() => setDrawerLead(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">Close</button>
          </div>
          <p className="text-sm text-slate-600">{drawerLead.company} • ${drawerLead.value?.toLocaleString()}</p>
          <p className="text-sm bg-slate-50 p-3 rounded-xl">{drawerLead.notes || "No notes."}</p>
          <div className="flex gap-2">
            <button onClick={() => runLeadAI(drawerLead)} className="flex items-center gap-1 bg-sky-600 text-white px-3 py-2 rounded-xl text-xs font-medium cursor-pointer">
              <Sparkles className="w-3.5 h-3.5" /> AI Lead Summary
            </button>
            <button onClick={() => runEmailAI(drawerLead)} className="border border-sky-200 text-sky-700 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer">
              Generate AI Email
            </button>
          </div>
          {aiResult && (
            <div className="bg-sky-50 p-4 rounded-xl text-sm space-y-1">
              <div className="font-bold">Risk Score: {aiResult.riskScore}/100 ({aiResult.suggestedPriority})</div>
              <p>{aiResult.summary}</p>
              <p className="font-medium text-sky-800">Next Step: {aiResult.nextBestAction}</p>
            </div>
          )}
          {emailDraft && (
            <div className="bg-slate-50 p-4 rounded-xl text-sm space-y-2 border border-slate-200">
              <div className="font-bold">Subject: {emailDraft.subject}</div>
              <pre className="whitespace-pre-wrap font-sans text-slate-700">{emailDraft.body}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
