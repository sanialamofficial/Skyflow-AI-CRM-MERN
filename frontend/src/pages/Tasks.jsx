import React, { useEffect, useState } from "react";
import { tasksAPI } from "../lib/services";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);

  const load = () => tasksAPI.list().then((res) => setTasks(res.data));
  useEffect(() => { load(); }, []);

  const toggleComplete = async (t) => {
    const nextStatus = t.status === "completed" ? "pending" : "completed";
    await tasksAPI.update(t._id, { status: nextStatus });
    load();
  };

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Follow-up Tasks</h1>
      <div className="bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex justify-between text-xs font-medium mb-1.5">
          <span>Completion Progress</span>
          <span>{completedCount}/{tasks.length} ({pct}%)</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-sky-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="space-y-2">
        {tasks.map((t) => {
          const isOverdue = t.status !== "completed" && new Date(t.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
          return (
            <div key={t._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={t.status === "completed"} onChange={() => toggleComplete(t)} />
                <div>
                  <div className={`font-medium text-sm ${t.status === "completed" ? "line-through text-slate-400" : ""}`}>{t.title}</div>
                  <div className="text-xs text-slate-500">
                    Due: <span className={isOverdue ? "text-rose-600 font-semibold" : ""}>{new Date(t.dueDate).toLocaleDateString()}</span>
                    {t.relatedLead ? ` • ${t.relatedLead.name}` : ""}
                  </div>
                </div>
              </div>
              <span className="text-xs capitalize px-2.5 py-1 rounded-full bg-slate-100">{t.priority}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
