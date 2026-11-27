import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Sparkles } from "lucide-react";
import { analyticsAPI, aiAPI } from "../lib/services";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    analyticsAPI.overview().then((res) => setData(res.data));
  }, []);

  const runInsights = async () => {
    setLoadingAI(true);
    try {
      const res = await aiAPI.salesInsights(data?.stats);
      setAiInsights(res.data);
    } finally {
      setLoadingAI(false);
    }
  };

  if (!data) return <div className="text-slate-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard Analytics</h1>
        <button onClick={runInsights} disabled={loadingAI} className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium cursor-pointer">
          <Sparkles className="w-4 h-4" /> {loadingAI ? "Analyzing..." : "AI Analyze Pipeline"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-sky-500 to-blue-700 text-white p-5 rounded-2xl">
          <div className="text-xs uppercase opacity-80">Total Pipeline</div>
          <div className="text-3xl font-bold mt-1">${data.stats.totalPipelineValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs text-slate-500">Revenue Won</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">${data.stats.wonValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs text-slate-500">Win Rate</div>
          <div className="text-2xl font-bold mt-1">{data.stats.winRate}%</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="text-xs text-slate-500">Open Follow-ups</div>
          <div className="text-2xl font-bold mt-1">{data.stats.openTasks}</div>
        </div>
      </div>

      {aiInsights && (
        <div className="bg-sky-50 border border-sky-200 p-5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sky-900">AI Pipeline Health: {aiInsights.healthScore}/100</h3>
          </div>
          <p className="text-sm text-sky-800 font-medium">{aiInsights.headline}</p>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            {aiInsights.recommendations?.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 h-72">
          <h3 className="font-semibold mb-3">Monthly Lead Engagement</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={data.trend}>
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="leads" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 h-72">
          <h3 className="font-semibold mb-3">Revenue Won Trend</h3>
          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={data.trend}>
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#0284c7" fill="#bae6fd" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
