import React, { useEffect, useState } from "react";
import { leadsAPI } from "../lib/services";

const STAGES = ["new", "qualified", "proposal", "won", "lost"];

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [dragId, setDragId] = useState(null);

  const load = () => leadsAPI.list().then((res) => setLeads(res.data));
  useEffect(() => { load(); }, []);

  const onDrop = async (targetStage) => {
    if (!dragId) return;
    const updated = leads.map((l) => (l._id === dragId ? { ...l, status: targetStage } : l));
    setLeads(updated);
    await leadsAPI.reorder([{ id: dragId, status: targetStage, order: 0 }]);
    setDragId(null);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Sales Pipeline (Kanban)</h1>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {STAGES.map((stage) => {
          const items = leads.filter((l) => l.status === stage);
          const total = items.reduce((s, l) => s + (l.value || 0), 0);
          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(stage)}
              className="bg-slate-100 rounded-2xl p-3 min-h-[420px] space-y-3"
            >
              <div className="flex justify-between items-center px-1">
                <span className="font-semibold capitalize text-sm">{stage} ({items.length})</span>
                <span className="text-xs font-bold text-sky-700">${total.toLocaleString()}</span>
              </div>
              {items.map((lead) => (
                <div
                  key={lead._id}
                  draggable
                  onDragStart={() => setDragId(lead._id)}
                  className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs cursor-grab active:cursor-grabbing"
                >
                  <div className="font-semibold text-sm">{lead.name}</div>
                  <div className="text-xs text-slate-500">{lead.company}</div>
                  <div className="mt-2 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">${(lead.value || 0).toLocaleString()}</span>
                    <span className="capitalize px-2 py-0.5 bg-sky-50 text-sky-700 rounded-full">{lead.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
