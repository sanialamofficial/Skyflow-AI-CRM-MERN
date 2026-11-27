import React, { useEffect, useState } from "react";
import { Pin } from "lucide-react";
import { notesAPI } from "../lib/services";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [content, setContent] = useState("");

  const load = () => notesAPI.list().then((res) => setNotes(res.data));
  useEffect(() => { load(); }, []);

  const addNote = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    await notesAPI.create({ content });
    setContent("");
    load();
  };

  const togglePin = async (n) => {
    await notesAPI.update(n._id, { pinned: !n.pinned });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Notes</h1>
      <form onSubmit={addNote} className="flex gap-2">
        <input className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm" placeholder="Write a deal note..." value={content} onChange={(e) => setContent(e.target.value)} />
        <button className="bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium cursor-pointer">Add Note</button>
      </form>
      <div className="columns-1 md:columns-3 gap-4 space-y-4">
        {notes.map((n) => (
          <div key={n._id} className={`break-inside-avoid bg-white p-4 rounded-2xl border ${n.pinned ? "border-sky-400 ring-1 ring-sky-200" : "border-slate-200"}`}>
            <div className="flex justify-between items-start gap-2">
              <p className="text-sm text-slate-700">{n.content}</p>
              <button onClick={() => togglePin(n)} className="cursor-pointer">
                <Pin className={`w-4 h-4 ${n.pinned ? "text-sky-600 fill-sky-600" : "text-slate-300"}`} />
              </button>
            </div>
            {n.lead && <div className="mt-3 text-xs text-sky-700 font-medium">Lead: {n.lead.name}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
