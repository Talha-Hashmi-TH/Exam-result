import { useState } from "react";
import { Trophy, Medal, Star, ArrowUpRight, Search } from "lucide-react";
import { Student, Result, Class, Exam } from "../types";
import { cn } from "../lib/utils";

interface Props {
  students: Student[];
  results: Result[];
  classes: Class[];
  exams: Exam[];
}

export default function RankList({ students, results, classes, exams }: Props) {
  const [obtained, setObtained] = useState("0");
  const [total, setTotal] = useState("100");
  const [selectedExam, setSelectedExam] = useState("");

  const calcPercentage = (Number(obtained) / Number(total) * 100) || 0;

  const rankings = [...results]
    .filter(r => !selectedExam || r.examId === selectedExam)
    .sort((a, b) => b.percentage - a.percentage)
    .map((r, i) => {
      const student = students.find(s => s.id === r.studentId);
      const cls = classes.find(c => c.id === r.classId);
      return {
        rank: i + 1,
        name: student?.name || "Unknown",
        className: cls ? `${cls.name}-${cls.division}` : "N/A",
        percentage: r.percentage.toFixed(1),
        marks: `${r.totalMarks}/${r.maxTotalMarks}`,
        grade: r.percentage >= 80 ? "A+" : r.percentage >= 60 ? "A" : r.percentage >= 40 ? "B" : "F"
      };
    });

  return (
    <div className="p-8 pb-32 grid grid-cols-12 gap-8 overflow-hidden">
      {/* Left: Rank List Table */}
      <div className="col-span-12 lg:col-span-8 bg-white rounded-[40px] shadow-sm border border-indigo-50 flex flex-col overflow-hidden">
        <div className="px-8 py-6 border-b border-indigo-50 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-6">
            <h3 className="font-black text-xl text-indigo-950 uppercase tracking-tight whitespace-nowrap">Global Rank List</h3>
            <select 
              className="px-4 py-2 bg-white border border-indigo-100 rounded-xl text-xs font-black uppercase tracking-widest text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-500/20"
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
            >
              <option value="">All Exams</option>
              {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <p className="text-xs font-bold text-slate-400">Total Entries: {rankings.length}</p>
        </div>
        <div className="flex-1 p-6">
          <table className="w-full text-left border-separate border-spacing-y-4">
            <thead>
              <tr className="text-xs font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-2">Rank</th>
                <th className="px-6 py-2">Student Name</th>
                <th className="px-6 py-2">Class</th>
                <th className="px-6 py-2 text-center">Score</th>
                <th className="px-6 py-2 text-center">%</th>
                <th className="px-6 py-2 text-center">Grade</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((r) => (
                <tr key={r.rank} className={cn(
                  "rounded-3xl group cursor-pointer transition-all hover:scale-[1.01]",
                  r.rank === 1 ? "bg-indigo-50/50 shadow-sm shadow-indigo-100" : "bg-slate-50 shadow-sm"
                )}>
                  <td className={cn(
                    "px-6 py-5 font-black text-2xl rounded-l-3xl",
                    r.rank === 1 ? "text-amber-500" : "text-slate-400"
                  )}>
                    {r.rank.toString().padStart(2, '0')}
                  </td>
                  <td className="px-6 py-5 font-bold text-slate-700">{r.name}</td>
                  <td className="px-6 py-5">
                    <span className="text-[10px] font-black uppercase text-indigo-500">{r.className}</span>
                  </td>
                  <td className="px-6 py-5 text-center font-mono text-slate-500 text-sm">{r.marks}</td>
                  <td className="px-6 py-5 text-center font-black text-slate-800">{r.percentage}%</td>
                  <td className="px-6 py-5 text-center rounded-r-3xl">
                    <span className={cn(
                      "px-4 py-1 rounded-full text-xs font-black text-white",
                      r.grade === "A+" ? "bg-emerald-500" : r.grade === "A" ? "bg-emerald-400" : "bg-indigo-400"
                    )}>
                      {r.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rankings.length === 0 && (
            <div className="p-20 text-center text-slate-300 font-black uppercase tracking-widest">
               No data available
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Calculator & Secondary Card */}
      <div className="col-span-12 lg:col-span-4 space-y-8">
        <div className="bg-amber-400 rounded-[40px] p-8 shadow-xl shadow-amber-100 flex flex-col">
          <h4 className="font-black text-indigo-950 text-xl uppercase tracking-tight mb-6 flex items-center gap-3">
            <div className="w-8 h-8 bg-white/40 rounded-xl flex items-center justify-center">
              <span className="text-indigo-900 font-black">?</span>
            </div>
            Calculator
          </h4>
          <div className="space-y-4">
            <div className="bg-white/30 p-5 rounded-3xl border border-white/20">
              <label className="text-[10px] font-black uppercase tracking-widest text-indigo-900 block mb-1">Marks Obtained</label>
              <input 
                type="number" 
                value={obtained}
                onChange={(e) => setObtained(e.target.value)}
                className="bg-transparent w-full text-3xl font-black text-indigo-950 outline-none placeholder-indigo-300" 
              />
            </div>
            <div className="bg-white/30 p-5 rounded-3xl border border-white/20">
              <label className="text-[10px] font-black uppercase tracking-widest text-indigo-900 block mb-1">Total Marks</label>
              <input 
                type="number" 
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="bg-transparent w-full text-3xl font-black text-indigo-950 outline-none placeholder-indigo-300" 
              />
            </div>
            <div className="mt-6 flex items-center justify-between px-2">
              <span className="text-indigo-900 font-bold italic">Score:</span>
              <span className="text-4xl font-black text-white drop-shadow-lg">{calcPercentage.toFixed(2)}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[40px] border border-indigo-50 p-8 shadow-sm">
          <h3 className="font-black uppercase tracking-widest text-[11px] text-slate-400 mb-8">Performance Awards</h3>
          <div className="space-y-8">
            {[
              { name: "John Dawson", award: "Most Consistent", color: "blue" },
              { name: "Sarah Miller", award: "Highest Attendance", color: "amber" }
            ].map((m, i) => (
              <div key={i} className="flex items-center gap-5">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold border shrink-0", 
                  m.color === 'blue' ? "bg-blue-50 border-blue-100 text-blue-600" : "bg-amber-50 border-amber-100 text-amber-600"
                )}>
                  {m.name.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-slate-800 leading-none mb-1">{m.name}</p>
                  <p className="text-[11px] font-black uppercase text-slate-300 tracking-[0.2em]">{m.award}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
