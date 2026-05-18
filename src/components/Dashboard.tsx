import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Award,
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { Student, Class, Result, Exam } from "../types";

interface Props {
  students: Student[];
  classes: Class[];
  results: Result[];
  exams: Exam[];
}

const StatCard = ({ title, value, iconText, trend, color }: any) => (
  <div className="bg-white rounded-[32px] p-6 shadow-sm border border-indigo-50 flex items-center gap-5 transform transition-transform hover:scale-[1.02]">
    <div className={cn(
      "w-16 h-16 rounded-3xl flex items-center justify-center text-3xl font-black",
      color === 'emerald' ? "bg-emerald-100 text-emerald-600" :
      color === 'blue' ? "bg-blue-100 text-blue-600" :
      color === 'amber' ? "bg-amber-100 text-amber-600" :
      "bg-indigo-100 text-indigo-600"
    )}>
      {iconText}
    </div>
    <div>
      <p className="text-sm font-black text-slate-400 uppercase tracking-tight leading-none mb-1">{title}</p>
      <p className="text-2xl font-black text-slate-800 leading-none">{value}</p>
      {trend && <span className="text-[10px] font-bold text-emerald-500 uppercase mt-1 inline-block">↑ {trend}</span>}
    </div>
  </div>
);

export default function Dashboard({ students, classes, results, exams }: Props) {
  const avgPercentage = results.length > 0 
    ? (results.reduce((acc, r) => acc + r.percentage, 0) / results.length).toFixed(1)
    : "0";

  const stats = [
    { title: "Students", value: "Active Global List", iconText: students.length.toString().padStart(2, '0'), color: "emerald" },
    { title: "Exams", value: "Active Sessions", iconText: (exams?.length || 0).toString().padStart(2, '0'), color: "blue" },
    { title: "Classes", value: "Institutional Orgs", iconText: classes.length.toString().padStart(2, '0'), color: "amber" },
    { title: "Avg Score", value: "Global Average", iconText: `${avgPercentage}%`, color: "indigo" },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white rounded-[40px] shadow-sm border border-indigo-50 flex flex-col overflow-hidden">
          <div className="px-8 py-6 border-b border-indigo-50 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-black text-xl text-indigo-950 uppercase tracking-tight">Recent Activity</h3>
            <button className="text-indigo-600 font-black text-sm uppercase tracking-widest hover:underline transition-all">View All Logs</button>
          </div>
          <div className="p-8 space-y-6">
            {[
              { text: "Grade 10-A Final Term marks entered by Sarah", time: "2 mins ago", type: "success" },
              { text: "New student Marcus Vane added to 11-Science", time: "1 hour ago", type: "info" },
              { text: "Monthly attendance report generated", time: "3 hours ago", type: "neutral" },
            ].map((activity, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className={cn(
                  "w-2 h-2 mt-2 rounded-full",
                  activity.type === 'success' ? "bg-emerald-500" : activity.type === 'info' ? "bg-blue-500" : "bg-slate-300"
                )} />
                <div>
                  <p className="font-bold text-slate-700 leading-tight">{activity.text}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-indigo-950 rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-800 rounded-full blur-2xl opacity-50"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300 mb-6">Principal's Brief</p>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-indigo-700 flex items-center justify-center text-xl font-black border border-indigo-500 text-white shadow-xl">AD</div>
            <div>
              <h5 className="font-black text-xl leading-none">Admin</h5>
              <p className="text-indigo-400 text-xs font-bold mt-1 uppercase tracking-widest">Administrator</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Attendance</p>
              <p className="text-2xl font-black">92%</p>
            </div>
            <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Status</p>
              <p className="text-2xl font-black text-amber-400">EXC</p>
            </div>
          </div>
          <button className="w-full mt-8 py-4 bg-white text-indigo-950 font-black rounded-2xl shadow-xl hover:bg-indigo-50 transition-colors uppercase text-xs tracking-widest leading-none">
            Generate Overview
          </button>
        </div>
      </div>
    </div>
  );
}
