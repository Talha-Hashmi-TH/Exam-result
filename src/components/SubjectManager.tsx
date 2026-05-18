import React, { useState } from "react";
import { Plus, Trash2, Search, X, Book, Trophy } from "lucide-react";
import { Subject, Exam } from "../types";

interface Props {
  subjects: Subject[];
  exams: Exam[];
  addSubject: (subject: Subject) => void;
  deleteSubject: (id: string) => void;
}

export default function SubjectManager({ subjects, exams, addSubject, deleteSubject }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [maxMarks, setMaxMarks] = useState(100);
  const [selectedExamId, setSelectedExamId] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !selectedExamId) return;
    
    addSubject({
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      maxMarks: maxMarks,
      examId: selectedExamId
    });
    
    setNewName("");
    setMaxMarks(100);
    setSelectedExamId("");
    setIsAdding(false);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Subject Management</h1>
          <p className="text-slate-500 font-medium">Configure subjects and their maximum possible scores for specific exams.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 transition-transform shadow-lg shadow-indigo-200 uppercase tracking-widest leading-none"
        >
          <Plus className="w-5 h-5" />
          <span>Add Subject</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/40 backdrop-blur-md">
          <form onSubmit={handleAdd} className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl space-y-6 border border-indigo-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-black text-indigo-950 uppercase tracking-tight">New Subject</h3>
              <button type="button" onClick={() => setIsAdding(false)}><X className="w-6 h-6 text-slate-300 hover:text-rose-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Select Exam</label>
                <select 
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  required
                >
                  <option value="">Choose Exam...</option>
                  {exams.map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Subject Name</label>
                <input 
                  type="text" 
                  autoFocus
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  placeholder="e.g. Physics"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Maximum Marks</label>
                <input 
                  type="number" 
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(Number(e.target.value))}
                  required
                />
              </div>
            </div>
            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-colors">
              Create Subject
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
              placeholder="Search subjects..."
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
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Subject Name</th>
                <th className="px-8 py-4">Exam</th>
                <th className="px-8 py-4">Max Marks</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((subject) => {
                const exam = exams.find(e => e.id === subject.examId);
                return (
                  <tr key={subject.id} className="bg-slate-50/50 hover:bg-indigo-50/50 transition-colors group rounded-2xl">
                    <td className="px-8 py-5 rounded-l-2xl">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-xl border border-indigo-50">
                          <Book className="w-4 h-4 text-indigo-600" />
                        </div>
                        <span className="font-black text-slate-800 italic uppercase tracking-tight">{subject.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-3 h-3 text-amber-400" />
                        <span className="font-bold text-slate-500 uppercase tracking-tighter text-[10px] bg-white px-2 py-1 rounded-lg border border-indigo-50">
                          {exam?.name || "Global / Unknown"}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-bold text-slate-500">{subject.maxMarks}</td>
                    <td className="px-8 py-5 text-right rounded-r-2xl">
                      <button 
                        onClick={() => deleteSubject(subject.id)}
                        className="p-2 opacity-0 group-hover:opacity-100 bg-white text-rose-600 rounded-xl shadow-sm border border-indigo-50 hover:bg-rose-600 hover:text-white transition-all ml-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
