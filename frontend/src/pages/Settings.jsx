import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authAPI, aiAPI } from "../lib/services";

export default function Settings() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [company, setCompany] = useState(user?.company || "");
  const [aiStatus, setAiStatus] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    aiAPI.status().then(setAiStatus).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const res = await authAPI.updateProfile({ name, company });
    setUser(res.user);
    setMsg("Profile updated");
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <form onSubmit={save} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="font-semibold">Profile</h2>
        {msg && <div className="text-sm text-emerald-600">{msg}</div>}
        <input className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
        <input className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" />
        <button className="bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium cursor-pointer">Save Changes</button>
      </form>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-1">
        <h2 className="font-semibold">Google Gemini AI Integration</h2>
        <p className="text-sm text-slate-600">
          Status: <span className={aiStatus?.configured ? "text-emerald-600 font-semibold" : "text-rose-600 font-semibold"}>{aiStatus?.configured ? "Connected" : "Not Configured"}</span>
        </p>
        {aiStatus?.model && <p className="text-xs text-slate-500">Model: {aiStatus.model}</p>}
      </div>
    </div>
  );
}
