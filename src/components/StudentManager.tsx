import React, { useState, ChangeEvent } from "react";
import { Plus, Search, Filter, MoreVertical, X, Trash2, Download } from "lucide-react";
import { Student, Class } from "../types";
import * as XLSX from 'xlsx';

interface Props {
  students: Student[];
  classes: Class[];
  addStudent: (s: Student) => void;
  deleteStudent: (id: string) => void;
}

export default function StudentManager({ students, classes, addStudent, deleteStudent }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRoll, setNewRoll] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [importClassId, setImportClassId] = useState("");

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRoll || !selectedClassId) return;
    
    const cls = classes.find(c => c.id === selectedClassId);
    if (!cls) return;

    addStudent({
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      name: newName,
      rollNumber: newRoll,
      classId: selectedClassId,
      division: cls.division
    });
    
    setNewName("");
    setNewRoll("");
    setSelectedClassId("");
    setIsAdding(false);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importClassId) {
      alert("Please select a class first.");
      return;
    }
    
    const cls = classes.find(c => c.id === importClassId);
    if (!cls) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (json.length < 2) return;
      const headers: string[] = json[0];
      const rollCol = headers.findIndex(h => h === 'Roll no.');
      const nameCol = headers.findIndex(h => h === 'Name');
      
      if (rollCol === -1 || nameCol === -1) {
        alert('Required columns (Roll no., Name) not found.');
        return;
      }
      
      json.slice(1).forEach(row => {
          if (!row[rollCol] || !row[nameCol]) return;
          addStudent({
            id: Math.random().toString(36).substr(2, 6).toUpperCase(),
            name: String(row[nameCol]),
            rollNumber: String(row[rollCol]),
            classId: importClassId,
            division: cls.division
          });
      });
      
      alert(`Imported students into ${cls.name} - ${cls.division}`);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Student Directory</h1>
          <p className="text-slate-500 font-medium">Manage student profiles, enrollment, and global records.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <select 
                className="px-4 py-3 bg-white border border-indigo-100 rounded-full font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-sm italic"
                value={importClassId}
                onChange={(e) => setImportClassId(e.target.value)}
            >
                <option value="">Select Class to Import</option>
                {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.division}</option>
                ))}
            </select>
          </div>
          <label className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-8 py-3 rounded-full font-black text-sm hover:scale-105 transition-transform shadow-lg shadow-indigo-100 uppercase tracking-widest whitespace-nowrap cursor-pointer">
            <Download className="w-5 h-5" />
            <span>Import Students</span>
            <input type="file" onChange={handleFileUpload} className="hidden" accept=".xlsx, .xls" />
          </label>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 transition-transform shadow-lg shadow-indigo-200 uppercase tracking-widest leading-none"
          >
            <Plus className="w-5 h-5 text-amber-400" />
            <span>Enroll Student</span>
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/40 backdrop-blur-md">
          <form onSubmit={handleEnroll} className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl space-y-6 border border-indigo-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-black text-indigo-950 uppercase tracking-tight">Enrollment</h3>
              <button type="button" onClick={() => setIsAdding(false)}><X className="w-6 h-6 text-slate-300 hover:text-rose-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Student Full Name</label>
                <input 
                  type="text" 
                  autoFocus
                  className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800"
                  placeholder="Enter name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Roll Number</label>
                  <input 
                    type="text" 
                    className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800 font-mono"
                    placeholder="1001"
                    value={newRoll}
                    onChange={(e) => setNewRoll(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Select Class</label>
                  <select 
                    className="w-full px-6 py-4 bg-slate-50 border border-indigo-50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-slate-800 italic"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                  >
                    <option value="">Choose...</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.division}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-colors">
              Add to Registry
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[40px] border border-indigo-50 shadow-sm overflow-hidden text-sm">
        <div className="p-6 bg-slate-50/30 border-b border-indigo-50">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name or roll number..."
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
                <th className="px-8 py-4">Identity</th>
                <th className="px-8 py-4">Roll No.</th>
                <th className="px-8 py-4">Grade</th>
                <th className="px-8 py-4 text-right">Management</th>
              </tr>
            </thead>
            <tbody>
              {students.filter(s => 
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                s.rollNumber.includes(searchTerm)
              ).map((student) => {
                const cls = classes.find(c => c.id === student.classId);
                return (
                  <tr key={student.id} className="bg-slate-50/50 hover:bg-indigo-50/50 transition-colors group rounded-2xl">
                    <td className="px-8 py-4 rounded-l-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center font-black text-indigo-600 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-800 leading-none mb-1">{student.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">REF ID: {student.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4 font-mono font-bold text-indigo-600">{student.rollNumber}</td>
                    <td className="px-8 py-4 font-black uppercase text-slate-500">
                      {cls ? `${cls.name} (${cls.division})` : "No Class"}
                    </td>
                    <td className="px-8 py-4 text-right rounded-r-2xl">
                      <button 
                        onClick={() => deleteStudent(student.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-5 h-5" />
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
