import { useState, useEffect } from "react";
import { Save, AlertCircle, CheckCircle2, FileSpreadsheet } from "lucide-react";
import { Student, Subject, Class, Result, Exam } from "../types";
import { motion } from "motion/react";

interface Props {
  students: Student[];
  classes: Class[];
  subjects: Subject[];
  results: Result[];
  exams: Exam[];
  updateMarks: (studentId: string, classId: string, examId: string, subjectId: string, value: number) => void;
}

export default function MarkEntry({ students, classes, subjects, results, exams, updateMarks }: Props) {
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const filteredSubjects = subjects.filter(s => s.examId === selectedExam);
  const filteredStudents = students.filter(s => s.classId === selectedClass);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  // Reset marks state when subject or class changes to prevent cross-subject data entry errors
  useEffect(() => {
    setMarks({});
  }, [selectedSubject, selectedClass, selectedExam]);

  // Set default subject when exam changes
  useEffect(() => {
    if (filteredSubjects.length > 0 && !filteredSubjects.find(s => s.id === selectedSubject)) {
      setSelectedSubject(filteredSubjects[0].id);
    } else if (filteredSubjects.length === 0) {
      setSelectedSubject("");
    }
  }, [selectedExam, subjects]);

  const handleSave = () => {
    if (Object.keys(marks).length === 0 || !selectedExam) return;
    setStatus("saving");
    Object.entries(marks).forEach(([studentId, value]) => {
      if (value !== "") {
        updateMarks(studentId, selectedClass, selectedExam, selectedSubject, Number(value));
      }
    });
    setTimeout(() => {
      setMarks({}); // Clear local inputs after saving to master state
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2000);
    }, 1000);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Mark Entry Interface</h1>
          <p className="text-slate-500 font-medium">Capture student grades for active terms and subjects.</p>
        </div>
        <div className="flex bg-white p-2 rounded-2xl border border-indigo-100 shadow-sm gap-3">
          <select 
            className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 outline-none cursor-pointer text-indigo-600"
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
          >
            <option value="">Select Exam</option>
            {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <div className="w-[1px] bg-indigo-50 self-stretch" />
          <select 
            className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 outline-none cursor-pointer text-indigo-600"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <option value="">Select Class</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} - {c.division}</option>
            ))}
          </select>
          <div className="w-[1px] bg-indigo-50 self-stretch" />
          <select 
            className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-transparent border-none focus:ring-0 outline-none cursor-pointer text-indigo-600"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Select Subject</option>
            {filteredSubjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.maxMarks})</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-indigo-50 shadow-sm overflow-hidden">
        <div className="p-8 bg-slate-50/30 border-b border-indigo-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-3xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
              <FileSpreadsheet className="text-white w-7 h-7" />
            </div>
            <div>
              <h3 className="font-black text-xl text-indigo-950 uppercase tracking-tight">
                {exams.find(e => e.id === selectedExam)?.name || "Select an Exam"}
              </h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                {selectedClass && selectedExam ? `Entering marks for ${subjects.find(s => s.id === selectedSubject)?.name}` : "Please select exam and class to continue"}
              </p>
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={status !== "idle" || !selectedClass || !selectedExam}
            className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 disabled:opacity-30 transition-all shrink-0 shadow-xl shadow-indigo-200 uppercase tracking-widest"
          >
            {status === "idle" && <><Save className="w-4 h-4 text-amber-400" /> Save Records</>}
            {status === "saving" && <span className="flex items-center gap-2"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> Committing...</span>}
            {status === "saved" && <><CheckCircle2 className="w-4 h-4 text-amber-400" /> Saved!</>}
          </button>
        </div>

        <div className="p-4">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                <th className="px-8 py-4 w-24">Roll No</th>
                <th className="px-8 py-4">Student</th>
                <th className="px-8 py-4 text-center">Marks Obtained</th>
                <th className="px-8 py-4 text-center w-48">Validation</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const mark = results.find(r => r.studentId === student.id && r.examId === selectedExam)?.marks[selectedSubject];
                return (
                  <tr key={student.id} className="bg-slate-50/50 hover:bg-indigo-50/30 transition-colors group rounded-2xl">
                    <td className="px-8 py-6 font-mono font-bold text-slate-400 rounded-l-2xl">{student.rollNumber}</td>
                    <td className="px-8 py-6 font-black text-slate-800">{student.name}</td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center">
                        <div className="relative group/input">
                          <input 
                            type="number" 
                            max={subjects.find(s => s.id === selectedSubject)?.maxMarks}
                            placeholder={mark !== undefined ? String(mark) : "--"}
                            className="w-28 text-center py-3 bg-white border-2 border-indigo-50 rounded-2xl font-black text-2xl text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all shadow-sm"
                            value={marks[student.id] || ""}
                            onChange={(e) => setMarks({...marks, [student.id]: e.target.value})}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 rounded-r-2xl">
                      <div className="flex justify-center">
                        {marks[student.id] || mark !== undefined ? (
                          <div className="flex items-center gap-2 text-indigo-600 bg-indigo-50/50 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{marks[student.id] ? "UNSAVED" : "SAVED"}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-slate-300 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>REQUIRED</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredStudents.length === 0 && (
            <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
              No students found in this class.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
