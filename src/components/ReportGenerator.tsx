import { useState, useRef, ChangeEvent } from "react";
import { User, FileText, Printer, Download, Eye, GraduationCap, Award, ImageIcon, FileSpreadsheet } from "lucide-react";
import { Student, Result, Subject, Class, Exam } from "../types";
import { toPng } from "html-to-image";
import download from "downloadjs";
import * as XLSX from 'xlsx';

interface Props {
  students: Student[];
  results: Result[];
  subjects: Subject[];
  classes: Class[];
  exams: Exam[];
}

export default function ReportGenerator({ students, results, subjects, classes, exams }: Props) {
  const [isPreviewOpen, setPreviewOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [studentSearch, setStudentSearch] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);
  const classListRef = useRef<HTMLDivElement>(null);

  const getRank = (studentId: string) => {
    if (!selectedExam) return null;
    const sortedResults = [...results]
      .filter(r => r.examId === selectedExam)
      .sort((a, b) => b.percentage - a.percentage);
    const index = sortedResults.findIndex(r => r.studentId === studentId);
    return index !== -1 ? index + 1 : null;
  };

  const currentClassStudents = students.filter(s => {
    const matchesClass = !selectedClass || s.classId === selectedClass;
    const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                         s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const handleDownloadImage = async () => {
    if (reportRef.current === null) return;
    try {
      const dataUrl = await toPng(reportRef.current, {
        backgroundColor: '#ffffff',
        cacheBust: true,
        pixelRatio: 2,
        style: {
          opacity: '1',
          visibility: 'visible'
        }
      });
      if (selectedStudent) {
        download(dataUrl, `Report-${selectedStudent.name.replace(/\s+/g, '_')}.png`);
      }
    } catch (err) {
      console.error('Failed to generate image', err);
    }
  };

  const handleBatchImage = async () => {
    if (classListRef.current === null) return;
    const cls = classes.find(c => c.id === selectedClass);
    const title = cls ? `${cls.name} - ${cls.division}` : "All Classes";
    
    try {
      const dataUrl = await toPng(classListRef.current, {
        backgroundColor: '#ffffff',
        cacheBust: true,
        pixelRatio: 2,
        style: {
          opacity: '1',
          visibility: 'visible'
        }
      });
      download(dataUrl, `Consolidated_Results_${title.replace(/\s+/g, '_')}.png`);
    } catch (err) {
      console.error('Failed to generate consolidated image', err);
    }
  };

  const exportToExcel = () => {
    if (!selectedClass || !selectedExam) return;
    const cls = classes.find(c => c.id === selectedClass);
    const exam = exams.find(e => e.id === selectedExam);
    if (!cls || !exam) return;

    const data: any[] = [];
    data.push([`Class: ${cls.name} - ${cls.division}`]);
    data.push([`Exam: ${exam.name}`]);
    data.push([]);
    
    const examSubjects = subjects.filter(s => s.examId === selectedExam);
    const headers = ['Roll Number', 'Name'];
    examSubjects.forEach(s => headers.push(s.name));
    headers.push('Total Marks', 'Percentage');
    data.push(headers);
    
    currentClassStudents.forEach(s => {
        const res = results.find(r => r.studentId === s.id && r.examId === selectedExam);
        const row: (string|number)[] = [s.rollNumber, s.name];
        examSubjects.forEach(sub => {
            row.push(res?.marks[sub.id] || 0);
        });
        row.push(res?.totalMarks || 0);
        row.push(res ? `${res.percentage.toFixed(2)}%` : '0%');
        data.push(row);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // Set column widths for better design
    worksheet['!cols'] = [
        { wch: 15 }, // Roll Number
        { wch: 30 }, // Name
        ...examSubjects.map(() => ({ wch: 15 })),
        { wch: 15 }, // Total Marks
        { wch: 15 }  // Percentage
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
    XLSX.writeFile(workbook, `Report_${cls.name}_${exam.name}.xlsx`);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight uppercase">Individual Reports</h1>
          <p className="text-slate-500 font-medium">Search students and generate official academic report cards.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 min-w-[200px]">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search student name..."
              className="w-full pl-12 pr-6 py-3 bg-white border border-indigo-100 rounded-2xl font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-sm"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
          </div>
          <select 
            className="w-full md:w-48 px-6 py-3 bg-white border border-indigo-100 rounded-2xl font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-sm"
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
          >
            <option value="">Select Exam</option>
            {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select 
            className="w-full md:w-48 px-6 py-3 bg-white border border-indigo-100 rounded-2xl font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-sm"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <option value="">All Classes</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} - {c.division}</option>
            ))}
          </select>
          <button 
            onClick={handleBatchImage}
            disabled={!selectedClass || !selectedExam}
            className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 disabled:opacity-30 transition-transform shadow-lg shadow-indigo-200 uppercase tracking-widest whitespace-nowrap"
          >
            <ImageIcon className="w-5 h-5 text-amber-400" />
            <span>Mark List</span>
          </button>
          <button 
            onClick={exportToExcel}
            disabled={!selectedClass || !selectedExam}
            className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-full font-black text-sm hover:scale-105 disabled:opacity-30 transition-transform shadow-lg shadow-emerald-200 uppercase tracking-widest whitespace-nowrap"
          >
            <FileSpreadsheet className="w-5 h-5 text-white" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Hidden Consolidated List for Image Capture */}
      <div className="fixed top-0 left-0 pointer-events-none -z-50" style={{ transform: 'translateX(-200%)' }}>
        <div className="w-[800px] p-16 bg-white space-y-10" ref={classListRef}>
          <div className="text-center space-y-2 border-b-4 border-indigo-600 pb-8">
            <h2 className="text-4xl font-black text-indigo-950 uppercase">DAYANAND COLLEGE OF COMMERCE</h2>
            <p className="text-xl font-bold text-slate-500 uppercase tracking-[0.3em] font-serif">Department of Computer and Application</p>
            <p className="text-indigo-600 font-black text-2xl uppercase italic">
              {exams.find(e => e.id === selectedExam)?.name || "Select Exam"}
            </p>
            <p className="text-slate-400 font-bold text-lg uppercase tracking-widest">
              {classes.find(c => c.id === selectedClass)?.name} {classes.find(c => c.id === selectedClass)?.division}
            </p>
          </div>
          
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-black uppercase tracking-widest text-slate-400 bg-slate-50">
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4 text-center">Percentage</th>
                <th className="px-6 py-4 text-center">Total Score</th>
                <th className="px-6 py-4 text-right">Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-50">
              {currentClassStudents.map(student => {
                const res = results.find(r => r.studentId === student.id && r.examId === selectedExam);
                const rank = getRank(student.id);
                return (
                  <tr key={student.id}>
                    <td className="px-6 py-5 font-black text-indigo-950 text-xl">{student.name}</td>
                    <td className="px-6 py-5 text-center font-black text-2xl text-emerald-600">{res ? `${res.percentage.toFixed(1)}%` : '--'}</td>
                    <td className="px-6 py-5 text-center font-bold text-slate-500 italic">{res ? `${res.totalMarks}/${res.maxTotalMarks}` : '--'}</td>
                    <td className="px-6 py-5 text-right font-black text-indigo-600">#{rank?.toString().padStart(2, '0') || '--'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          <div className="pt-20 flex justify-between border-t border-slate-100">
            <div className="text-center">
              <div className="w-48 border-b-2 border-slate-900 mb-2"></div>
              <p className="text-xs font-black uppercase tracking-widest">Class Teacher</p>
            </div>
            <div className="text-center">
              <div className="w-48 border-b-2 border-slate-900 mb-2"></div>
              <p className="text-xs font-black uppercase tracking-widest">Principal</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-indigo-50 shadow-sm mb-12">
        <table className="w-full text-left border-separate border-spacing-y-2 px-6">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                <th className="px-8 py-6">Roll No</th>
                <th className="px-8 py-6">Student Name</th>
                <th className="px-8 py-6">Performance Status</th>
                <th className="px-8 py-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentClassStudents.map((student) => {
                const result = results.find(r => r.studentId === student.id && r.examId === selectedExam);
                const hasResult = !!result;

                return (
                  <tr key={student.id} className="bg-slate-50/50 hover:bg-indigo-50/50 transition-all group rounded-2xl">
                    <td className="px-8 py-5 rounded-l-3xl">
                      <span className="font-mono font-bold text-slate-400">#{student.rollNumber}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-indigo-50 shadow-sm group-hover:scale-110 transition-transform">
                          <User className="w-5 h-5 text-indigo-400" />
                        </div>
                        <span className="font-black text-slate-800 uppercase italic tracking-tight">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      {hasResult ? (
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${result.percentage >= 40 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                          <span className={`${result.percentage >= 40 ? 'text-emerald-600' : 'text-rose-600'} text-[10px] font-black uppercase tracking-widest`}>
                            {result.percentage.toFixed(1)}% Scored • {result.percentage >= 40 ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-slate-300" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Marks Pending</span>
                        </div>
                      )}
                    </td>
                    <td className="px-8 py-5 text-right rounded-r-3xl">
                      <button 
                        onClick={() => {
                          setSelectedStudent(student);
                          setPreviewOpen(true);
                        }}
                        disabled={!selectedExam}
                        className="inline-flex items-center gap-2 bg-indigo-950 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:scale-105 disabled:opacity-30 transition-all shadow-lg shadow-indigo-100"
                      >
                        <FileText className="w-3 h-3 text-amber-400" />
                        Generate Report Card
                      </button>
                    </td>
                  </tr>
                );
              })}

              {currentClassStudents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                        <GraduationCap className="w-8 h-8 text-slate-200" />
                      </div>
                      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-xs">No students found matching current filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
      </div>

      {isPreviewOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/40 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[48px] shadow-2xl overflow-hidden flex flex-col border border-indigo-100">
            <div className="px-10 py-8 bg-indigo-50/50 border-b border-indigo-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-black text-2xl uppercase tracking-tight text-indigo-950">Academic Report</h3>
              </div>
              <button onClick={() => setPreviewOpen(false)} className="w-10 h-10 flex items-center justify-center bg-indigo-100 hover:bg-rose-500 hover:text-white rounded-full transition-all font-black text-lg">×</button>
            </div>
            
            <div className="flex-1 overflow-auto p-12 space-y-10">
              <div ref={reportRef} className="bg-white p-2">
                {(() => {
                const result = results.find(r => r.studentId === selectedStudent.id && r.examId === selectedExam);
                const cls = classes.find(c => c.id === selectedStudent.classId);
                const currentExamSubjects = subjects.filter(s => s.examId === selectedExam);
                
                // Calculate percentage even if result doesn't exist yet for visual placeholder
                const percentage = result?.percentage || 0;
                const totalMarks = result?.totalMarks || 0;
                const maxTotalMarks = result?.maxTotalMarks || currentExamSubjects.reduce((acc, s) => acc + s.maxMarks, 0);

                return (
                  <>
                    <div className="border-b-4 pb-10 border-indigo-600 text-center space-y-8">
                      <div className="space-y-2">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em]">Institution</p>
                        <h2 className="text-4xl font-black text-indigo-950 italic">DAYANAND COLLEGE OF COMMERCE</h2>
                        <p className="font-bold text-indigo-600 uppercase tracking-[0.2em] font-serif">Department of Computer and Application</p>
                      </div>

                      <div className="bg-slate-50 py-4 px-8 inline-block rounded-2xl border border-indigo-50">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Examination Name</p>
                        <p className="font-black text-slate-700 text-2xl uppercase tracking-tighter">
                          {exams.find(e => e.id === selectedExam)?.name || "Academic Session 2024-25"}
                        </p>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Student Particulars</p>
                        <h3 className="font-black text-4xl text-indigo-950 uppercase tracking-tight">{selectedStudent.name}</h3>
                        <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-6 py-2 rounded-full">
                          <span>Roll No: #{selectedStudent.rollNumber}</span>
                          <span className="w-1 h-1 bg-indigo-300 rounded-full" />
                          <span>Class: {cls?.name} {cls?.division}</span>
                        </div>
                      </div>
                    </div>

                    <table className="w-full text-sm mt-8">
                      <thead>
                        <tr className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-400 border-b-2 border-slate-100">
                          <th className="py-6 text-left">Subject / Course Details</th>
                          <th className="py-6 text-center">Max Marks</th>
                          <th className="py-6 text-right text-indigo-950">Marks Obtained</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {currentExamSubjects.map((sub) => (
                          <tr key={sub.id} className="group">
                            <td className="py-6 font-black text-slate-700 italic border-l-4 border-transparent group-hover:border-indigo-600 pl-4">{sub.name}</td>
                            <td className="py-6 text-center font-bold text-slate-400">{sub.maxMarks}</td>
                            <td className="py-6 text-right font-black text-2xl text-indigo-950">
                              {result?.marks[sub.id] ?? '00'}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-indigo-950 text-white">
                          <td className="px-6 py-8 font-black uppercase tracking-widest text-sm text-indigo-300">Total Aggregate Score</td>
                          <td className="py-8 text-center font-black text-indigo-200 text-lg">{maxTotalMarks}</td>
                          <td className="px-6 py-8 text-right text-4xl font-black text-white italic underline decoration-amber-400 underline-offset-8">
                            {totalMarks}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="grid grid-cols-3 gap-8 pt-10">
                      <div className="bg-slate-50 p-8 rounded-[40px] text-center border-2 border-indigo-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Overall Percentage</p>
                        <p className="text-4xl font-black text-indigo-950 leading-none">{percentage.toFixed(1)}%</p>
                      </div>
                      <div className="bg-slate-50 p-8 rounded-[40px] text-center border-2 border-indigo-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Grade Point</p>
                        <p className="text-4xl font-black text-emerald-500 leading-none">
                          {percentage >= 80 ? 'A+' : percentage >= 60 ? 'A' : percentage >= 40 ? 'B' : 'F'}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-8 rounded-[40px] text-center border-2 border-indigo-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Final Result</p>
                        <p className="text-4xl font-black text-indigo-950 leading-none underline decoration-emerald-500 underline-offset-8">
                          {percentage >= 40 ? 'PASS' : 'FAIL'}
                        </p>
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="bg-indigo-950 rounded-[32px] p-8 mt-10 relative overflow-hidden shadow-2xl shadow-indigo-100">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-300">AI Counselor Review</p>
                  </div>
                  <p className="text-sm italic text-indigo-100 leading-relaxed font-bold">
                    "This student demonstrates a strong grasp of core concepts. Consistency is key to long-term success. Project work is commendable and they are a consistent asset to the classroom environment."
                  </p>
                </div>
                <div className="absolute -right-8 -bottom-8 opacity-10">
                  <Award className="w-32 h-32 text-amber-400 rotate-12" />
                </div>
              </div>
            </div>
          </div>

            <div className="px-12 py-8 bg-white border-t border-indigo-50 flex gap-4">
              <button 
                onClick={handleDownloadImage}
                className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-3 shadow-2xl shadow-indigo-200"
              >
                <ImageIcon className="w-5 h-5 text-amber-400" /> Save as Image
              </button>
              <button className="flex-1 border-2 border-indigo-600 text-indigo-600 py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-3">
                <Download className="w-5 h-5" /> Save as PDF
              </button>
              <button className="p-4 border-2 border-indigo-50 rounded-2xl hover:bg-slate-50 transition-colors">
                <Printer className="w-6 h-6 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
