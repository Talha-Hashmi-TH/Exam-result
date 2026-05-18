/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from "react";
import { 
  Users, 
  LayoutDashboard, 
  BookOpen, 
  GraduationCap, 
  FileSpreadsheet, 
  Trophy,
  Book,
  Menu,
  X,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { Class, Student, Result, Subject, Exam } from "./types";

import Dashboard from "./components/Dashboard";
import ClassManager from "./components/ClassManager";
import StudentManager from "./components/StudentManager";
import MarkEntry from "./components/MarkEntry";
import ReportGenerator from "./components/ReportGenerator";
import RankList from "./components/RankList";
import SubjectManager from "./components/SubjectManager";
import ExamManager from "./components/ExamManager";

type View = "dashboard" | "classes" | "students" | "marks" | "reports" | "ranks" | "subjects" | "exams";

export default function App() {
  const [activeView, setActiveView] = useState<View>("dashboard");
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);

  // Load data from DB
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/api/db");
        if (response.ok) {
          const data = await response.json();
          setClasses(data.classes || []);
          setStudents(data.students || []);
          setResults(data.results || []);
          setSubjects(data.subjects || []);
          setExams(data.exams || []);
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Save data to DB
  const syncWithDb = useCallback(async (newClasses: Class[], newStudents: Student[], newResults: Result[], newSubjects: Subject[], newExams: Exam[]) => {
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          classes: newClasses, 
          students: newStudents, 
          results: newResults, 
          subjects: newSubjects,
          exams: newExams
        })
      });
    } catch (error) {
      console.error("Failed to sync with DB:", error);
    }
  }, []);

  const addClass = (newClass: Class) => {
    const updated = [...classes, newClass];
    setClasses(updated);
    syncWithDb(updated, students, results, subjects, exams);
  };

  const deleteClass = (id: string) => {
    const updatedClasses = classes.filter(c => c.id !== id);
    const updatedStudents = students.filter(s => s.classId !== id);
    const updatedResults = results.filter(r => !updatedStudents.find(s => s.id === r.studentId));
    setClasses(updatedClasses);
    setStudents(updatedStudents);
    setResults(updatedResults);
    syncWithDb(updatedClasses, updatedStudents, updatedResults, subjects, exams);
  };

  const addStudent = (student: Student) => {
    const updated = [...students, student];
    setStudents(updated);
    syncWithDb(classes, updated, results, subjects, exams);
  };

  const deleteStudent = (id: string) => {
    const updatedStudents = students.filter(s => s.id !== id);
    const updatedResults = results.filter(r => r.studentId !== id);
    setStudents(updatedStudents);
    setResults(updatedResults);
    syncWithDb(classes, updatedStudents, updatedResults, subjects, exams);
  };
  
  const addSubject = (subject: Subject) => {
    const updated = [...subjects, subject];
    setSubjects(updated);
    syncWithDb(classes, students, results, updated, exams);
  };

  const deleteSubject = (id: string) => {
    const updated = subjects.filter(s => s.id !== id);
    setSubjects(updated);
    syncWithDb(classes, students, results, updated, exams);
  };

  const addExam = (exam: Exam) => {
    const updated = [...exams, exam];
    setExams(updated);
    syncWithDb(classes, students, results, subjects, updated);
  };

  const deleteExam = (id: string) => {
    const updatedExams = exams.filter(e => e.id !== id);
    const updatedResults = results.filter(r => r.examId !== id);
    setExams(updatedExams);
    setResults(updatedResults);
    syncWithDb(classes, students, updatedResults, subjects, updatedExams);
  };

  const updateMarks = (studentId: string, classId: string, examId: string, subjectId: string, value: number) => {
    setResults(prev => {
      const existing = prev.find(r => r.studentId === studentId && r.examId === examId);
      const newMarks = existing ? { ...existing.marks, [subjectId]: value } : { [subjectId]: value };
      
      const totalMarks = Object.values(newMarks).reduce((a, b) => (a as number) + (b as number), 0) as number;
      const subjectsWithMarks = Object.keys(newMarks).length;
      
      // Calculate max total based on current subjects configuration for this specific exam
      const examSubjects = subjects.filter(s => s.examId === examId);
      const maxTotal = examSubjects.reduce((sum, s) => sum + s.maxMarks, 0); 
      const percentage = maxTotal > 0 ? ((totalMarks as number) / maxTotal) * 100 : 0;

      const finalResult = {
        id: existing?.id || Math.random().toString(36).substr(2, 9),
        studentId,
        classId,
        examId,
        academicTerm: "Final Term 2024",
        marks: newMarks,
        totalMarks,
        maxTotalMarks: maxTotal,
        percentage,
        updatedAt: Date.now()
      };

      let next;
      if (existing) {
        next = prev.map(r => (r.studentId === studentId && r.examId === examId) ? finalResult : r);
      } else {
        next = [...prev, finalResult];
      }
      syncWithDb(classes, students, next, subjects, exams);
      return next;
    });
  };

  const navigation = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "classes", name: "Classes", icon: BookOpen },
    { id: "exams", name: "Exams", icon: Trophy },
    { id: "subjects", name: "Subjects", icon: Book },
    { id: "students", name: "Students", icon: GraduationCap },
    { id: "marks", name: "Enter Marks", icon: FileSpreadsheet },
    { id: "reports", name: "Report Cards", icon: Users },
    { id: "ranks", name: "Rank List", icon: Trophy },
  ];

  const renderView = () => {
    if (isLoading) {
      return (
        <div className="h-full flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="font-black text-indigo-950 uppercase tracking-widest text-sm animate-pulse">Syncing Database...</p>
        </div>
      );
    }
    const props = { classes, students, results, subjects, exams, addClass, deleteClass, addStudent, deleteStudent, updateMarks, addSubject, deleteSubject, addExam, deleteExam };
    switch (activeView) {
      case "dashboard": return <Dashboard {...props} />;
      case "classes": return <ClassManager {...props} />;
      case "subjects": return <SubjectManager {...props} />;
      case "exams": return <ExamManager {...props} />;
      case "students": return <StudentManager {...props} />;
      case "marks": return <MarkEntry {...props} />;
      case "reports": return <ReportGenerator {...props} />;
      case "ranks": return <RankList {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  return (
    <div className="flex h-screen bg-indigo-50 font-sans text-slate-800 selection:bg-indigo-100">
      {/* Sidebar - Vibrant Indigo Theme */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-indigo-600 flex flex-col z-20 shadow-2xl overflow-hidden"
      >
        <div className="h-20 flex items-center px-6 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center shadow-lg shrink-0">
              <GraduationCap className="text-indigo-900 w-6 h-6" />
            </div>
            {isSidebarOpen && (
              <h1 className="text-white font-black text-xs tracking-tight leading-none italic whitespace-normal uppercase max-w-[150px]">
                Dayanand <span className="text-amber-400">College of Commerce</span>
              </h1>
            )}
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as View)}
                className={cn(
                  "w-full flex items-center gap-4 p-3 rounded-2xl transition-all duration-200 group text-sm font-bold uppercase tracking-tight",
                  isActive 
                    ? "bg-white/10 text-white shadow-inner" 
                    : "text-indigo-100 hover:bg-white/5"
                )}
              >
                <div className={cn(
                  "w-2 h-2 rounded-full shrink-0 transition-colors",
                  isActive ? "bg-amber-400" : "bg-indigo-400 group-hover:bg-indigo-300"
                )} />
                {isSidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-6">
          <div className="bg-white/10 p-4 rounded-3xl border border-white/20 text-white">
            <p className="text-[10px] font-black text-amber-300 uppercase tracking-widest leading-none mb-1">Admin</p>
            <p className="text-sm font-bold truncate">Admin</p>
            {isSidebarOpen && <p className="text-[10px] opacity-60">Principal Administrator</p>}
          </div>
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-4 mt-4 p-3 text-indigo-200 hover:text-white transition-colors rounded-2xl hover:bg-white/5"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            {isSidebarOpen && <span className="text-xs font-black uppercase tracking-widest">Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-indigo-100 flex items-center justify-between px-8 z-10 shrink-0">
          <div>
            <h2 className="text-2xl font-black text-indigo-950 uppercase tracking-tight">
              {navigation.find(n => n.id === activeView)?.name}
            </h2>
            <p className="text-sm text-slate-500 font-medium">Academic Session 2023-2024</p>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="bg-rose-500 text-white px-6 py-2.5 rounded-full font-black text-sm shadow-lg shadow-rose-200 hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 uppercase tracking-wide">
              <span>+ New Entry</span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-indigo-50">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-indigo-950 leading-none">Admin</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Admin Panel</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border-2 border-indigo-200 flex items-center justify-center font-black text-indigo-600 shadow-sm">
                AD
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

