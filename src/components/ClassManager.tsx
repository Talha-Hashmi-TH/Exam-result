import React, { useState } from "react";
import { Plus, Trash2, Edit2, Search, X } from "lucide-react";
import { Class } from "../types";

interface Props {
  classes: Class[];
  addClass: (cls: Class) => void;
  deleteClass: (id: string) => void;
}

export default function ClassManager({ classes, addClass, deleteClass }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newDivision, setNewDivision] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName || !newDivision) return;
    addClass({
      id: Math.random().toString(36).substr(2, 5).toUpperCase(),
      name: newClassName,
      division: newDivision
    });
    setNewClassName("");
    setNewDivision("");
    setIsAdding(false);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Institutions & Classes</h1>
          <p className="text-slate-500 font-medium">Define your academic structure and divisions.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-rose-500 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 transition-transform shadow-lg shadow-rose-200 uppercase tracking-widest leading-none"
        >
          <Plus className="w-5 h-5" />
          <span>Add Class</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/40 backdrop-blur-md">
          <form onSubmit={handleAdd} className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl space-y-6 border border-indigo-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-black text-indigo-950 uppercase tracking-tight">New Class</h3>
              <button type="button" onClick={() => setIsAdding(false)}><X className="w-6 h-6 text-slate-300 hover:text-rose-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Class Name (e.g. Grade 10)</label>
                <input 
                  type="text" 
                  autoFocus
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  placeholder="Enter name..."
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Division (e.g. Science / A)</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  placeholder="Enter division..."
                  value={newDivision}
                  onChange={(e) => setNewDivision(e.target.value)}
                />
              </div>
            </div>
            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-colors">
              Confirm & Create
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[40px] border border-indigo-50 shadow-sm overflow-hidden text-sm">
        <div className="p-6 border-b border-indigo-50 bg-slate-50/30 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search classes..."
              className="w-full pl-12 pr-6 py-3 bg-white border border-indigo-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="p-2">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-xs font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-4">ID</th>
                <th className="px-8 py-4">Class Name</th>
                <th className="px-8 py-4">Division</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((cls) => (
                <tr key={cls.id} className="bg-slate-50/50 hover:bg-indigo-50/50 transition-colors group rounded-2xl">
                  <td className="px-8 py-5 font-mono text-slate-400 rounded-l-2xl">{cls.id}</td>
                  <td className="px-8 py-5 font-black text-slate-800">{cls.name}</td>
                  <td className="px-8 py-5">
                    <span className="px-4 py-1 bg-white border border-indigo-100 rounded-full text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                      {cls.division}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="text-[10px] font-black text-slate-400 uppercase">Active</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right rounded-r-2xl">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => deleteClass(cls.id)}
                        className="p-2 bg-white text-rose-600 rounded-xl shadow-sm border border-indigo-50 hover:bg-rose-600 hover:text-white transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 bg-white text-indigo-600 rounded-xl shadow-sm border border-indigo-50 hover:bg-indigo-600 hover:text-white transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
