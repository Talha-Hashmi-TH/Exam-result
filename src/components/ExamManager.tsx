import React, { useState } from "react";
import { Plus, Trash2, Search, X, Calendar, Trophy } from "lucide-react";
import { Exam } from "../types";

interface Props {
  exams: Exam[];
  addExam: (exam: Exam) => void;
  deleteExam: (id: string) => void;
}

export default function ExamManager({ exams, addExam, deleteExam }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    
    addExam({
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      date: date
    });
    
    setNewName("");
    setIsAdding(false);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Exams & Terms</h1>
          <p className="text-slate-500 font-medium">Create and manage different examination rounds.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 transition-transform shadow-lg shadow-indigo-200 uppercase tracking-widest leading-none"
        >
          <Plus className="w-5 h-5" />
          <span>New Exam</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/40 backdrop-blur-md">
          <form onSubmit={handleAdd} className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl space-y-6 border border-indigo-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-black text-indigo-950 uppercase tracking-tight">Schedule Exam</h3>
              <button type="button" onClick={() => setIsAdding(false)}><X className="w-6 h-6 text-slate-300 hover:text-rose-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Exam Name</label>
                <input 
                  type="text" 
                  autoFocus
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  placeholder="e.g. Mid-Term Examination"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Start Date</label>
                <input 
                  type="date" 
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>
            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-colors">
              Schedule Exam
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map((exam) => (
          <div key={exam.id} className="bg-white p-8 rounded-[40px] border border-indigo-50 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
            
            <div className="relative z-10 space-y-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                <Trophy className="w-6 h-6 text-indigo-600" />
              </div>
              
              <div>
                <h3 className="text-xl font-black text-indigo-950 uppercase italic leading-tight mb-1">{exam.name}</h3>
                <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                  <Calendar className="w-3 h-3" />
                  {new Date(exam.date).toLocaleDateString()}
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest leading-none">Active</span>
                <button 
                  onClick={() => deleteExam(exam.id)}
                  className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all shadow-sm group-hover:scale-105"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
