import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { contactsAPI } from "../lib/services";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");

  const load = () => contactsAPI.list({ search }).then((res) => setContacts(res.data));
  useEffect(() => { load(); }, [search]);

  const toggleFav = async (c) => {
    await contactsAPI.update(c._id, { favorite: !c.favorite });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Contacts</h1>
        <input className="border border-slate-200 bg-white rounded-xl px-3 py-2 text-sm" placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {contacts.map((c) => (
          <div key={c._id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold">{c.name}</div>
                <div className="text-xs text-slate-500">{c.title} • {c.company}</div>
              </div>
              <button onClick={() => toggleFav(c)} className="cursor-pointer">
                <Star className={`w-4 h-4 ${c.favorite ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
              </button>
            </div>
            <div className="text-xs text-slate-600">{c.email} • {c.phone}</div>
            <div className="flex flex-wrap gap-1 pt-1">
              {c.tags?.map((t) => <span key={t} className="text-[11px] px-2 py-0.5 bg-sky-50 text-sky-700 rounded-full">{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
