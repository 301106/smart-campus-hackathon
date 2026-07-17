import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Mic, Paperclip, Bell, Search, Settings, Moon, Sun,
  ChevronRight, MapPin, Navigation, BookOpen, AlertCircle,
  BarChart2, Calendar, Clock, CloudSun, BookMarked, CheckCircle2,
  Sparkles, GraduationCap, Bot, User, Eye, EyeOff, ArrowRight,
  X, Zap, Shield, TrendingUp, Building2, FlaskConical, Layers,
  MessageSquare, MoreHorizontal, Plus, Home, Users, FileText,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Screen = "login" | "dashboard";
type MsgType = "text" | "rooms" | "library" | "attendance" | "faculty" | "complaint" | "assignment";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  time: string;
  type?: MsgType;
  typing?: boolean;
}

interface Toast {
  id: number;
  message: string;
  variant: "success" | "info" | "error";
}

// ─── Utilities ───────────────────────────────────────────────────────────────

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}

function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// ─── AI Responses ─────────────────────────────────────────────────────────────

const aiResponses: Record<string, { text: string; type: MsgType }> = {
  classroom: {
    text: "I found 3 available classrooms that fit your free hour from 1:20 PM to 2:10 PM. The closest option is highlighted.",
    type: "rooms",
  },
  library: {
    text: "Here are the search results from the university library. I've shown availability and rack locations.",
    type: "library",
  },
  attendance: {
    text: "Here's your current attendance summary across all enrolled subjects.",
    type: "attendance",
  },
  faculty: {
    text: "Here's the availability status for your department faculty members right now.",
    type: "faculty",
  },
  complaint: {
    text: "Your complaint has been submitted successfully. Here's the tracking summary.",
    type: "complaint",
  },
  assignment: {
    text: "Here are your upcoming assignments sorted by deadline urgency.",
    type: "assignment",
  },
};

function detectIntent(text: string): { text: string; type: MsgType } | null {
  const t = text.toLowerCase();
  if (t.includes("classroom") || t.includes("room") || t.includes("free hour") || t.includes("class")) return aiResponses.classroom;
  if (t.includes("library") || t.includes("book")) return aiResponses.library;
  if (t.includes("attendance") || t.includes("percentage")) return aiResponses.attendance;
  if (t.includes("faculty") || t.includes("professor") || t.includes("teacher")) return aiResponses.faculty;
  if (t.includes("complaint") || t.includes("report") || t.includes("issue")) return aiResponses.complaint;
  if (t.includes("assignment") || t.includes("deadline") || t.includes("due")) return aiResponses.assignment;
  return null;
}

// ─── Campus Illustration SVG ──────────────────────────────────────────────────

function CampusIllustration() {
  return (
    <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-md">
      {/* Sky */}
      <rect width="480" height="360" fill="url(#sky)" />
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="buildingGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Ground */}
      <ellipse cx="240" cy="340" rx="220" ry="30" fill="rgba(255,255,255,0.08)" />

      {/* Main Building */}
      <rect x="120" y="160" width="240" height="160" rx="8" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      {/* Building windows */}
      {[0,1,2,3].map(col => [0,1,2].map(row => (
        <rect key={`w-${col}-${row}`} x={140 + col*52} y={180 + row*36} width="28" height="20" rx="4"
          fill={Math.random() > 0.4 ? "rgba(251,191,36,0.6)" : "rgba(255,255,255,0.15)"}
          stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      )))}
      {/* Entrance */}
      <rect x="200" y="270" width="80" height="50" rx="6" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <rect x="220" y="288" width="16" height="32" rx="3" fill="rgba(255,255,255,0.3)" />
      <rect x="244" y="288" width="16" height="32" rx="3" fill="rgba(255,255,255,0.3)" />
      {/* Roof */}
      <path d="M108 165 L240 110 L372 165 Z" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <circle cx="240" cy="108" r="10" fill="rgba(251,191,36,0.7)" />

      {/* Left smaller building */}
      <rect x="20" y="210" width="90" height="110" rx="6" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      {[0,1].map(c => [0,1,2].map(r => (
        <rect key={`lw-${c}-${r}`} x={32 + c*36} y={224 + r*28} width="20" height="15" rx="3" fill="rgba(255,255,255,0.2)" />
      )))}
      <rect x="42" y="280" width="30" height="40" rx="3" fill="rgba(255,255,255,0.2)" />

      {/* Right smaller building */}
      <rect x="370" y="200" width="90" height="120" rx="6" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      {[0,1].map(c => [0,1,2].map(r => (
        <rect key={`rw-${c}-${r}`} x={382 + c*36} y={214 + r*28} width="20" height="15" rx="3" fill="rgba(255,255,255,0.2)" />
      )))}
      <rect x="398" y="278" width="30" height="42" rx="3" fill="rgba(255,255,255,0.2)" />

      {/* Path */}
      <path d="M180 320 Q240 310 300 320" stroke="rgba(255,255,255,0.25)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M80 340 Q240 315 400 340" stroke="rgba(255,255,255,0.15)" strokeWidth="6" strokeLinecap="round" fill="none" />

      {/* Trees */}
      {[60, 400, 90, 430].map((x, i) => (
        <g key={`tree-${i}`}>
          <rect x={x - 3} y={270 + (i%2)*20} width="6" height="30" fill="rgba(255,255,255,0.3)" />
          <ellipse cx={x} cy={265 + (i%2)*20} rx="16" ry="18" fill="rgba(16,185,129,0.5)" />
        </g>
      ))}

      {/* AI floating orbs / nodes */}
      <circle cx="80" cy="80" r="22" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <text x="80" y="86" textAnchor="middle" fontSize="18">🤖</text>

      <circle cx="400" cy="60" r="22" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <text x="400" y="66" textAnchor="middle" fontSize="18">📚</text>

      <circle cx="50" cy="160" r="20" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <text x="50" y="166" textAnchor="middle" fontSize="16">🗺</text>

      <circle cx="430" cy="150" r="20" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <text x="430" y="156" textAnchor="middle" fontSize="16">📊</text>

      {/* Connecting lines */}
      <line x1="100" y1="88" x2="165" y2="165" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="380" y1="74" x2="330" y2="165" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="68" y1="165" x2="140" y2="210" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="4 4" />

      {/* Students */}
      <circle cx="190" cy="315" r="10" fill="rgba(255,255,255,0.3)" />
      <path d="M185 325 Q190 340 195 325" fill="rgba(255,255,255,0.25)" />

      <circle cx="290" cy="318" r="10" fill="rgba(255,255,255,0.3)" />
      <path d="M285 328 Q290 342 295 328" fill="rgba(255,255,255,0.25)" />

      {/* Phone/device glow */}
      <rect x="174" y="305" width="14" height="9" rx="2" fill="rgba(251,191,36,0.5)" />
      <rect x="276" y="310" width="12" height="7" rx="2" fill="rgba(251,191,36,0.5)" />

      {/* Stars / particles */}
      {[[30,40],[150,30],[340,25],[450,90],[460,200]].map(([x,y],i) => (
        <circle key={`star-${i}`} cx={x} cy={y} r="2" fill="rgba(255,255,255,0.4)" />
      ))}
    </svg>
  );
}

// ─── AI Result Cards ──────────────────────────────────────────────────────────

function RoomCards({ dark }: { dark: boolean }) {
  const rooms = [
    { id: "C304", capacity: 60, available: "2:20 PM", floor: "3rd Floor, Block C", closest: true },
    { id: "B212", capacity: 40, available: "3:10 PM", floor: "2nd Floor, Block B", closest: false },
    { id: "A105", capacity: 80, available: "4:00 PM", floor: "1st Floor, Block A", closest: false },
  ];
  return (
    <div className="flex flex-col gap-2 mt-1">
      {rooms.map((r) => (
        <div key={r.id} className={cn(
          "rounded-xl border p-3 flex items-center gap-3 transition-all duration-200 hover:shadow-md",
          dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100",
          r.closest && "ring-2 ring-blue-500/30"
        )}>
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0",
            r.closest ? "bg-blue-100 text-blue-600" : dark ? "bg-slate-700" : "bg-slate-50"
          )}>🏫</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={cn("text-sm font-semibold", dark ? "text-white" : "text-slate-900")}>Room {r.id}</span>
              {r.closest && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full font-medium">Closest</span>}
            </div>
            <p className={cn("text-[11px] mt-0.5", dark ? "text-slate-400" : "text-slate-500")}>
              Capacity: {r.capacity} · {r.floor}
            </p>
            <p className={cn("text-[11px]", dark ? "text-emerald-400" : "text-emerald-600")}>
              Available until {r.available}
            </p>
          </div>
          <button className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors">
            <Navigation size={11} /> Navigate
          </button>
        </div>
      ))}
    </div>
  );
}

function LibraryCards({ dark }: { dark: boolean }) {
  const books = [
    { title: "Operating Systems Concepts", author: "Silberschatz", rack: "C-12", available: true, emoji: "📘" },
    { title: "Computer Networks", author: "Tanenbaum", rack: "B-08", available: false, emoji: "📗" },
  ];
  return (
    <div className="flex flex-col gap-2 mt-1">
      {books.map((b) => (
        <div key={b.title} className={cn("rounded-xl border p-3 flex items-center gap-3 hover:shadow-md transition-all", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
          <div className={cn("w-12 h-14 rounded-lg flex items-center justify-center text-2xl flex-shrink-0", dark ? "bg-slate-700" : "bg-slate-50")}>{b.emoji}</div>
          <div className="flex-1 min-w-0">
            <p className={cn("text-sm font-semibold leading-tight", dark ? "text-white" : "text-slate-900")}>{b.title}</p>
            <p className={cn("text-[11px] mt-0.5", dark ? "text-slate-400" : "text-slate-500")}>{b.author} · Rack {b.rack}</p>
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 inline-block",
              b.available ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
            )}>{b.available ? "Available" : "Checked Out"}</span>
          </div>
          <button disabled={!b.available} className={cn("flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
            b.available ? "bg-emerald-500 hover:bg-emerald-600 text-white" : "bg-slate-100 text-slate-400 cursor-not-allowed"
          )}>Borrow</button>
        </div>
      ))}
    </div>
  );
}

function AttendanceCard({ dark }: { dark: boolean }) {
  const subjects = [
    { name: "Data Structures", pct: 92, color: "#2563EB" },
    { name: "Operating Systems", pct: 85, color: "#10B981" },
    { name: "DBMS", pct: 78, color: "#F59E0B" },
    { name: "Computer Networks", pct: 71, color: "#EF4444" },
  ];
  const overall = 87;
  const r = 28, c = 36, dash = 2 * Math.PI * r;
  return (
    <div className={cn("rounded-xl border p-4 mt-1", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
      <div className="flex items-center gap-5 mb-4">
        <div className="relative flex-shrink-0">
          <svg width="72" height="72" viewBox={`0 0 ${c * 2} ${c * 2}`}>
            <circle cx={c} cy={c} r={r} fill="none" stroke={dark ? "#334155" : "#F1F5F9"} strokeWidth="8" />
            <circle cx={c} cy={c} r={r} fill="none" stroke="#2563EB" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${dash * overall / 100} ${dash * (1 - overall / 100)}`}
              strokeDashoffset={dash * 0.25} transform={`rotate(-90 ${c} ${c})`} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={cn("text-base font-bold", dark ? "text-white" : "text-slate-900")}>{overall}%</span>
          </div>
        </div>
        <div>
          <p className={cn("text-sm font-semibold", dark ? "text-white" : "text-slate-900")}>Overall Attendance</p>
          <p className={cn("text-xs mt-0.5", dark ? "text-emerald-400" : "text-emerald-600")}>Above minimum (75%)</p>
          <p className={cn("text-xs mt-1", dark ? "text-slate-400" : "text-slate-500")}>Predicted end-of-sem: 84%</p>
        </div>
      </div>
      <div className="space-y-2">
        {subjects.map((s) => (
          <div key={s.name}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className={dark ? "text-slate-400" : "text-slate-600"}>{s.name}</span>
              <span className={cn("font-semibold", dark ? "text-white" : "text-slate-900")}>{s.pct}%</span>
            </div>
            <div className={cn("h-1.5 rounded-full", dark ? "bg-slate-700" : "bg-slate-100")}>
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FacultyCards({ dark }: { dark: boolean }) {
  const faculty = [
    { name: "Dr. Rajesh Kumar", dept: "CS — Algorithms", office: "Block A, Room 201", available: true, emoji: "👨‍🏫" },
    { name: "Prof. Meena Iyer", dept: "CS — Networks", office: "Block B, Room 105", available: false, emoji: "👩‍🏫" },
  ];
  return (
    <div className="flex flex-col gap-2 mt-1">
      {faculty.map((f) => (
        <div key={f.name} className={cn("rounded-xl border p-3 flex items-center gap-3 hover:shadow-md transition-all", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
          <div className={cn("w-11 h-11 rounded-full flex items-center justify-center text-2xl flex-shrink-0", dark ? "bg-slate-700" : "bg-slate-50")}>{f.emoji}</div>
          <div className="flex-1 min-w-0">
            <p className={cn("text-sm font-semibold", dark ? "text-white" : "text-slate-900")}>{f.name}</p>
            <p className={cn("text-[11px]", dark ? "text-slate-400" : "text-slate-500")}>{f.dept}</p>
            <p className={cn("text-[11px]", dark ? "text-slate-500" : "text-slate-400")}>{f.office}</p>
          </div>
          <span className={cn("text-[10px] font-semibold px-2 py-1 rounded-full flex-shrink-0",
            f.available ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
          )}>{f.available ? "Available" : "In Class"}</span>
        </div>
      ))}
    </div>
  );
}

function ComplaintCard({ dark }: { dark: boolean }) {
  return (
    <div className={cn("rounded-xl border p-4 mt-1", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className={cn("text-sm font-semibold", dark ? "text-white" : "text-slate-900")}>Complaint Submitted</p>
          <p className={cn("text-xs mt-0.5", dark ? "text-slate-400" : "text-slate-500")}>ID: CMP-2024-0847</p>
        </div>
        <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-amber-100 text-amber-700">Open</span>
      </div>
      <div className="flex gap-3 text-xs">
        <div className={cn("flex-1 rounded-lg p-2.5", dark ? "bg-slate-700" : "bg-slate-50")}>
          <p className={cn("font-medium", dark ? "text-white" : "text-slate-700")}>Priority</p>
          <p className="text-amber-600 font-semibold mt-0.5">Medium</p>
        </div>
        <div className={cn("flex-1 rounded-lg p-2.5", dark ? "bg-slate-700" : "bg-slate-50")}>
          <p className={cn("font-medium", dark ? "text-white" : "text-slate-700")}>Submitted</p>
          <p className={cn("font-semibold mt-0.5", dark ? "text-slate-300" : "text-slate-600")}>{now()}</p>
        </div>
      </div>
    </div>
  );
}

function AssignmentCards({ dark }: { dark: boolean }) {
  const assignments = [
    { subject: "Operating Systems", title: "Process Scheduling Lab", due: "Tomorrow, 11:59 PM", priority: "High", status: "Pending", emoji: "💻" },
    { subject: "DBMS", title: "ER Diagram — Hospital System", due: "Jul 20, 11:59 PM", priority: "Medium", status: "In Progress", emoji: "🗄" },
    { subject: "Computer Networks", title: "TCP/IP Protocol Report", due: "Jul 22, 11:59 PM", priority: "Low", status: "Not Started", emoji: "🌐" },
  ];
  const pColor: Record<string, string> = { High: "bg-rose-100 text-rose-700", Medium: "bg-amber-100 text-amber-700", Low: "bg-blue-100 text-blue-700" };
  const sColor: Record<string, string> = { Pending: "bg-slate-100 text-slate-600", "In Progress": "bg-blue-100 text-blue-700", "Not Started": "bg-rose-100 text-rose-700" };
  return (
    <div className="flex flex-col gap-2 mt-1">
      {assignments.map((a) => (
        <div key={a.title} className={cn("rounded-xl border p-3 flex items-center gap-3 hover:shadow-md transition-all", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
          <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0", dark ? "bg-slate-700" : "bg-slate-50")}>{a.emoji}</div>
          <div className="flex-1 min-w-0">
            <p className={cn("text-xs", dark ? "text-slate-400" : "text-slate-500")}>{a.subject}</p>
            <p className={cn("text-sm font-medium truncate", dark ? "text-white" : "text-slate-900")}>{a.title}</p>
            <p className={cn("text-[11px] mt-0.5", dark ? "text-slate-500" : "text-slate-400")}>Due: {a.due}</p>
          </div>
          <div className="flex flex-col gap-1 items-end flex-shrink-0">
            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", pColor[a.priority])}>{a.priority}</span>
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", sColor[a.status])}>{a.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────

function TypingDots({ dark }: { dark: boolean }) {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("w-2 h-2 rounded-full animate-bounce", dark ? "bg-slate-500" : "bg-slate-300")}
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }} />
      ))}
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({ msg, dark }: { msg: Message; dark: boolean }) {
  const isAI = msg.role === "ai";
  return (
    <div className={cn("flex gap-3", isAI ? "flex-row" : "flex-row-reverse")}>
      <div className={cn(
        "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm",
        isAI ? "bg-gradient-to-br from-blue-600 to-violet-600" : "bg-gradient-to-br from-emerald-500 to-teal-600"
      )}>
        {isAI ? <Bot size={14} /> : <User size={14} />}
      </div>
      <div className={cn("flex flex-col gap-1", isAI ? "items-start" : "items-end", "max-w-[85%]")}>
        {msg.typing ? (
          <div className={cn("rounded-2xl rounded-tl-sm border", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <TypingDots dark={dark} />
          </div>
        ) : (
          <>
            <div className={cn(
              "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
              isAI
                ? cn("rounded-tl-sm", dark ? "bg-slate-800 border border-slate-700 text-slate-100" : "bg-white border border-slate-100 text-slate-800")
                : "bg-blue-600 text-white rounded-tr-sm"
            )}>
              {msg.text}
            </div>
            {msg.type === "rooms" && <RoomCards dark={dark} />}
            {msg.type === "library" && <LibraryCards dark={dark} />}
            {msg.type === "attendance" && <AttendanceCard dark={dark} />}
            {msg.type === "faculty" && <FacultyCards dark={dark} />}
            {msg.type === "complaint" && <ComplaintCard dark={dark} />}
            {msg.type === "assignment" && <AssignmentCards dark={dark} />}
          </>
        )}
        <p className="text-[10px] text-slate-400 px-1">{msg.time}</p>
      </div>
    </div>
  );
}

// ─── Quick Actions ────────────────────────────────────────────────────────────

const ACTIONS = [
  { emoji: "🏫", label: "Find Empty Classroom", desc: "Locate available rooms now", query: "classroom", bg: "bg-blue-50 hover:bg-blue-100 border-blue-100", icon_bg: "bg-blue-100 text-blue-600" },
  { emoji: "📚", label: "Search Library", desc: "Find books & resources", query: "library", bg: "bg-emerald-50 hover:bg-emerald-100 border-emerald-100", icon_bg: "bg-emerald-100 text-emerald-600" },
  { emoji: "📝", label: "Report Complaint", desc: "Submit maintenance issues", query: "complaint", bg: "bg-rose-50 hover:bg-rose-100 border-rose-100", icon_bg: "bg-rose-100 text-rose-600" },
  { emoji: "👨‍🏫", label: "Faculty Availability", desc: "Check professor schedules", query: "faculty", bg: "bg-violet-50 hover:bg-violet-100 border-violet-100", icon_bg: "bg-violet-100 text-violet-600" },
  { emoji: "📊", label: "Attendance Predictor", desc: "Track your attendance", query: "attendance", bg: "bg-amber-50 hover:bg-amber-100 border-amber-100", icon_bg: "bg-amber-100 text-amber-600" },
  { emoji: "📅", label: "Assignment Reminder", desc: "Upcoming deadlines", query: "assignment", bg: "bg-cyan-50 hover:bg-cyan-100 border-cyan-100", icon_bg: "bg-cyan-100 text-cyan-600" },
  { emoji: "🗺", label: "Campus Navigation", desc: "Find your way around", query: "classroom", bg: "bg-fuchsia-50 hover:bg-fuchsia-100 border-fuchsia-100", icon_bg: "bg-fuchsia-100 text-fuchsia-600" },
];

const SUGGESTIONS = [
  "Find an empty classroom for 1 PM",
  "Search for OS Concepts book",
  "Check my attendance percentage",
  "Is Dr. Rajesh Kumar available?",
  "Report AC issue in Lab 201",
  "Show upcoming assignment deadlines",
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: "ai",
    text: "Hello Hemanth! 👋 I'm CampusAI, your intelligent campus assistant. I can help you find empty classrooms, search library books, track attendance, locate faculty, report issues, and much more. What can I help you with today?",
    time: "1:15 PM",
    type: "text",
  },
  {
    id: 2,
    role: "user",
    text: "I have a free hour from 1:20 PM to 2:10 PM.",
    time: "1:18 PM",
    type: "text",
  },
  {
    id: 3,
    role: "ai",
    text: "I found 3 available classrooms that fit your free hour from 1:20 PM to 2:10 PM. The closest option is highlighted.",
    time: "1:18 PM",
    type: "rooms",
  },
];

// ─── Toast System ─────────────────────────────────────────────────────────────

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  const colors: Record<string, string> = {
    success: "bg-emerald-600",
    info: "bg-blue-600",
    error: "bg-rose-600",
  };
  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-[100]">
      {toasts.map((t) => (
        <div key={t.id} className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-xl", colors[t.variant])}
          style={{ animation: "slideInUp 0.25s ease" }}>
          <CheckCircle2 size={16} />
          <span>{t.message}</span>
          <button onClick={() => onDismiss(t.id)} className="ml-1 hover:opacity-70 transition-opacity"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ id?: string; pw?: string }>({});

  const features = [
    { icon: <Building2 size={16} />, text: "AI Classroom Finder" },
    { icon: <BookOpen size={16} />, text: "Smart Library Search" },
    { icon: <BarChart2 size={16} />, text: "Attendance Assistant" },
    { icon: <Navigation size={16} />, text: "Campus Navigation" },
    { icon: <AlertCircle size={16} />, text: "Maintenance Complaints" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!id) errs.id = "Student ID is required";
    if (!pw) errs.pw = "Password is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setTimeout(onLogin, 1400);
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-[52%] bg-gradient-to-br from-[#1E40AF] via-[#2563EB] to-[#7C3AED] relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-violet-400/10 blur-3xl" />
          <div className="absolute -bottom-16 left-1/4 w-64 h-64 rounded-full bg-blue-300/10 blur-3xl" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        </div>

        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-white text-xl font-bold tracking-tight">CampusAI</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
              Your AI-Powered<br />
              <span className="text-blue-200">Smart Campus</span><br />
              Assistant
            </h1>
            <p className="text-blue-200 text-base leading-relaxed max-w-sm">
              One intelligent interface for everything on campus — classrooms, library, attendance, faculty, and more.
            </p>
          </div>

          {/* Illustration */}
          <div className="flex-1 flex items-center justify-center -mx-4">
            <CampusIllustration />
          </div>

          {/* Features */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5">
                <div className="text-blue-200 flex-shrink-0">{f.icon}</div>
                <span className="text-white text-xs font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC] p-8 lg:p-12">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">Campus<span className="text-blue-600">AI</span></span>
        </div>

        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">
            <div className="mb-7">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-200">
                <GraduationCap size={24} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
              <p className="text-slate-500 text-sm">Sign in to your university account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Student ID */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Student ID</label>
                <input
                  type="text"
                  value={id}
                  onChange={(e) => { setId(e.target.value); setErrors(p => ({ ...p, id: undefined })); }}
                  placeholder="e.g. 21CSB045"
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border text-sm bg-white text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200",
                    "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                    errors.id ? "border-rose-400 bg-rose-50" : "border-slate-200 hover:border-slate-300"
                  )}
                />
                {errors.id && <p className="text-xs text-rose-600 mt-1">{errors.id}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-sm font-medium text-slate-700">Password</label>
                  <button type="button" className="text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors">Forgot password?</button>
                </div>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={pw}
                    onChange={(e) => { setPw(e.target.value); setErrors(p => ({ ...p, pw: undefined })); }}
                    placeholder="Enter your password"
                    className={cn(
                      "w-full px-4 py-3 pr-11 rounded-xl border text-sm bg-white text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200",
                      "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                      errors.pw ? "border-rose-400 bg-rose-50" : "border-slate-200 hover:border-slate-300"
                    )}
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.pw && <p className="text-xs text-rose-600 mt-1">{errors.pw}</p>}
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2.5">
                <button type="button" onClick={() => setRemember(v => !v)}
                  className={cn("w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0",
                    remember ? "bg-blue-600 border-blue-600" : "border-slate-300 hover:border-blue-400"
                  )}>
                  {remember && <CheckCircle2 size={12} className="text-white" />}
                </button>
                <span className="text-sm text-slate-600">Remember me for 30 days</span>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-300 disabled:opacity-70 mt-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>Sign in <ArrowRight size={16} /></>
                )}
              </button>
            </form>
          </div>

          {/* Security note */}
          <div className="mt-5 flex items-center justify-center gap-2 text-slate-400">
            <Shield size={14} />
            <p className="text-xs">Secure login using your university credentials</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideInUp {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────

function DashboardScreen({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [searchOpen, setSearchOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  let nextId = useRef(100);

  const [time, setTime] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id); }, []);
  const timeStr = time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = time.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const addToast = useCallback((message: string, variant: Toast["variant"] = "success") => {
    const id = nextId.current++;
    setToasts(p => [...p, { id, message, variant }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  const sendMessage = useCallback((text?: string) => {
    const t = (text ?? input).trim();
    if (!t) return;
    const id1 = nextId.current++;
    const id2 = nextId.current++;
    const id3 = nextId.current++;
    const userMsg: Message = { id: id1, role: "user", text: t, time: now(), type: "text" };
    const typing: Message = { id: id2, role: "ai", text: "", time: now(), typing: true };
    setMessages(p => [...p, userMsg, typing]);
    setInput("");
    const intent = detectIntent(t);
    setTimeout(() => {
      setMessages(p => p.filter(m => m.id !== id2));
      const ai: Message = {
        id: id3,
        role: "ai",
        text: intent?.text ?? "I'm processing your request. Let me check the campus systems for you and get back shortly.",
        time: now(),
        type: intent?.type ?? "text",
      };
      setMessages(p => [...p, ai]);
    }, 1600);
  }, [input]);

  const bg = dark ? "bg-slate-900" : "bg-[#F8FAFC]";
  const card = dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100";
  const txt = dark ? "text-slate-100" : "text-slate-900";
  const sub = dark ? "text-slate-400" : "text-slate-500";
  const muted = dark ? "text-slate-500" : "text-slate-400";
  const divider = dark ? "border-slate-700" : "border-slate-100";
  const inputBg = dark ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900";

  const navItems = [
    { label: "Dashboard", icon: <Home size={16} /> },
    { label: "Classrooms", icon: <Building2 size={16} /> },
    { label: "Library", icon: <BookOpen size={16} /> },
    { label: "Faculty", icon: <Users size={16} /> },
    { label: "Reports", icon: <FileText size={16} /> },
  ];

  const sidebarSummary = [
    { icon: <GraduationCap size={15} />, label: "Today's Classes", value: "4 classes", sub: "Next: Data Structures 2:10 PM", color: "text-blue-600 bg-blue-50" },
    { icon: <BarChart2 size={15} />, label: "Attendance", value: "87%", sub: "Above minimum threshold", color: "text-emerald-600 bg-emerald-50" },
    { icon: <Calendar size={15} />, label: "Assignments Due", value: "3 pending", sub: "OS Assignment — Tomorrow", color: "text-amber-600 bg-amber-50" },
    { icon: <BookMarked size={15} />, label: "Library Books", value: "2 books", sub: "Return by July 20", color: "text-violet-600 bg-violet-50" },
    { icon: <AlertCircle size={15} />, label: "Open Complaints", value: "1 open", sub: "AC issue Lab 201 — Pending", color: "text-rose-600 bg-rose-50" },
  ];

  const upcoming = [
    { label: "OS Internal Exam", date: "Jul 17", emoji: "📝", priority: "High" },
    { label: "Library Book Return", date: "Jul 20", emoji: "📚", priority: "Medium" },
    { label: "CN Project Demo", date: "Jul 21", emoji: "🖥", priority: "Medium" },
    { label: "DBMS Assignment", date: "Jul 22", emoji: "🗄", priority: "Low" },
  ];

  return (
    <div className={cn("min-h-screen flex flex-col", bg)} style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Header */}
      <header className={cn(
        "sticky top-0 z-40 border-b",
        dark ? "bg-slate-900/90 border-slate-800 backdrop-blur-md" : "bg-white/80 border-slate-100 backdrop-blur-md shadow-sm"
      )}>
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200">
              <Sparkles size={15} className="text-white" />
            </div>
            <span className={cn("text-lg font-bold tracking-tight", txt)}>
              Campus<span className="text-blue-600">AI</span>
            </span>
          </div>

          {/* Nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((n) => (
              <button key={n.label} onClick={() => setActiveNav(n.label)}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                  activeNav === n.label
                    ? "bg-blue-600 text-white shadow-sm"
                    : dark ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                )}>
                {n.icon}{n.label}
              </button>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className={cn(
              "hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all duration-200 cursor-text",
              searchOpen ? "w-56" : "w-40",
              dark ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-400"
            )} onClick={() => { setSearchOpen(true); }}>
              <Search size={14} className="flex-shrink-0" />
              <span className="text-xs">Search campus…</span>
            </div>

            {/* Dark mode */}
            <button onClick={() => setDark(!dark)}
              className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                dark ? "bg-slate-800 text-amber-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <button onClick={() => addToast("You have 3 new notifications", "info")}
              className={cn("relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                dark ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}>
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
            </button>

            {/* Settings */}
            <button className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
              dark ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}>
              <Settings size={16} />
            </button>

            {/* Avatar */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow">H</div>
              <div className="hidden md:block">
                <p className={cn("text-sm font-semibold leading-none", txt)}>Hemanth</p>
                <p className={cn("text-[11px] leading-none mt-0.5", muted)}>CSE · 3rd Year</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-6 grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
        {/* Left */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Hero */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 p-7 text-white">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
              <div className="absolute -bottom-8 left-12 w-40 h-40 rounded-full bg-violet-400/20 blur-3xl" />
              <div className="absolute inset-0 opacity-5"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
            </div>
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium mb-1">{dateStr}</p>
                <h1 className="text-3xl font-bold tracking-tight mb-1">Hi, Hemanth 👋</h1>
                <p className="text-blue-100 font-medium mb-1">Welcome back to CampusAI.</p>
                <p className="text-blue-200 text-sm max-w-md">Your intelligent assistant for everything on campus.</p>
              </div>
              <div className="hidden md:flex flex-col items-end gap-2">
                <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 text-right">
                  <p className="text-2xl font-bold">{timeStr}</p>
                  <p className="text-blue-200 text-xs">Live Campus Time</p>
                </div>
                <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-medium">All Systems Operational</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className={cn("text-xs font-semibold uppercase tracking-wider", muted)}>Quick Actions</h2>
              <button className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1">
                See all <ChevronRight size={11} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
              {ACTIONS.map((a) => (
                <button key={a.label} onClick={() => { sendMessage(a.query + " now"); addToast(`Searching: ${a.label}`, "info"); }}
                  className={cn("group border rounded-xl p-3.5 flex flex-col items-center gap-2 text-center transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95",
                    dark ? "bg-slate-800 border-slate-700 hover:bg-slate-750 hover:border-slate-600" : a.bg
                  )}>
                  <span className="text-2xl leading-none">{a.emoji}</span>
                  <span className={cn("text-[11px] font-medium leading-tight", dark ? "text-slate-300" : "text-slate-700")}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div className={cn("flex flex-col rounded-2xl border overflow-hidden shadow-sm", card)} style={{ minHeight: 480, maxHeight: 580 }}>
            {/* Chat header */}
            <div className={cn("flex items-center gap-3 px-5 py-3.5 border-b flex-shrink-0", divider)}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shadow-sm">
                <Bot size={17} className="text-white" />
              </div>
              <div className="flex-1">
                <p className={cn("text-sm font-semibold", txt)}>CampusAI Assistant</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  <p className="text-xs text-emerald-600 font-medium">Online · Instant responses</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setMessages(INITIAL_MESSAGES)}
                  className={cn("flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors",
                    dark ? "border-slate-700 text-slate-400 hover:bg-slate-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  )}>
                  <Plus size={12} /> New chat
                </button>
                <button className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                  dark ? "text-slate-400 hover:bg-slate-700" : "text-slate-400 hover:bg-slate-50"
                )}><MoreHorizontal size={15} /></button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 scrollbar-none">
              {messages.map((m) => <MessageBubble key={m.id} msg={m} dark={dark} />)}
              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            <div className={cn("px-5 pt-2 pb-2 flex gap-2 flex-wrap border-t", divider)}>
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => setInput(s)}
                  className={cn("text-[11px] px-2.5 py-1.5 rounded-full border font-medium transition-all hover:-translate-y-px",
                    dark ? "border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200" : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  )}>{s}</button>
              ))}
            </div>

            {/* Input */}
            <div className={cn("px-4 py-3 border-t", divider)}>
              <div className={cn(
                "flex items-center gap-2 rounded-xl border px-4 py-2.5 transition-all duration-200",
                "focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500",
                inputBg
              )}>
                <button className={cn("transition-colors flex-shrink-0", dark ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600")}
                  onClick={() => addToast("File attachment coming soon", "info")}>
                  <Paperclip size={17} />
                </button>
                <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Ask anything about your campus…"
                  className="flex-1 bg-transparent text-sm placeholder:text-slate-400 outline-none min-w-0" />
                <button onClick={() => addToast("Voice input activated", "info")}
                  className={cn("transition-colors flex-shrink-0", dark ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600")}>
                  <Mic size={17} />
                </button>
                <button onClick={() => sendMessage()} disabled={!input.trim()}
                  className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center text-white transition-all duration-150 hover:shadow-md hover:shadow-blue-200 active:scale-95">
                  <Send size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Time & Weather */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 text-white p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-3xl font-bold tracking-tight leading-none">{timeStr}</p>
                <p className="text-slate-400 text-xs mt-1.5">{dateStr}</p>
              </div>
              <div className="text-right">
                <CloudSun size={26} className="text-amber-300 ml-auto mb-1" />
                <p className="text-lg font-bold">32°C</p>
                <p className="text-slate-400 text-[11px]">Partly Cloudy</p>
              </div>
            </div>
            <div className="h-px bg-white/10 mb-3" />
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
              <p className="text-slate-300 text-[11px]">Campus systems all operational</p>
            </div>
          </div>

          {/* Today's Summary */}
          <div className={cn("rounded-2xl border overflow-hidden shadow-sm", card)}>
            <div className={cn("flex items-center justify-between px-4 pt-4 pb-3 border-b", divider)}>
              <h3 className={cn("text-sm font-semibold", txt)}>Today's Summary</h3>
              <button className="text-[11px] text-blue-600 font-medium hover:underline">View all</button>
            </div>
            <div className="p-3 space-y-1">
              {sidebarSummary.map((item, i) => (
                <button key={i} onClick={() => sendMessage(item.label.toLowerCase())}
                  className={cn("w-full flex items-center gap-3 p-2.5 rounded-xl transition-all duration-150 text-left group hover:-translate-x-0.5",
                    dark ? "hover:bg-slate-700" : "hover:bg-slate-50"
                  )}>
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", item.color)}>{item.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-[11px]", sub)}>{item.label}</p>
                    <p className={cn("text-sm font-semibold leading-none", txt)}>{item.value}</p>
                    <p className={cn("text-[10px] truncate mt-0.5", muted)}>{item.sub}</p>
                  </div>
                  <ChevronRight size={13} className={cn("flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity", muted)} />
                </button>
              ))}
            </div>
          </div>

          {/* Attendance Ring */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={cn("text-sm font-semibold", txt)}>Attendance Overview</h3>
              <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">Good</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                <svg width="68" height="68" viewBox="0 0 72 72">
                  <circle cx="36" cy="36" r="28" fill="none" stroke={dark ? "#334155" : "#F1F5F9"} strokeWidth="8" />
                  <circle cx="36" cy="36" r="28" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28 * 0.87} ${2 * Math.PI * 28 * 0.13}`}
                    strokeDashoffset={2 * Math.PI * 28 * 0.25} transform="rotate(-90 36 36)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={cn("text-sm font-bold", txt)}>87%</span>
                </div>
              </div>
              <div className="space-y-2 flex-1">
                {[["DS", 92, "#2563EB"], ["OS", 85, "#10B981"], ["DBMS", 78, "#F59E0B"]].map(([s, p, c]) => (
                  <div key={String(s)}>
                    <div className={cn("flex justify-between text-[10px] mb-0.5", sub)}>
                      <span>{s}</span><span className={cn("font-semibold", txt)}>{p}%</span>
                    </div>
                    <div className={cn("h-1.5 rounded-full", dark ? "bg-slate-700" : "bg-slate-100")}>
                      <div className="h-full rounded-full" style={{ width: `${p}%`, backgroundColor: String(c) }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={cn("text-sm font-semibold", txt)}>Upcoming Events</h3>
              <button className="text-[11px] text-blue-600 font-medium hover:underline">View calendar</button>
            </div>
            <div className="space-y-2.5">
              {upcoming.map((e) => {
                const pClr: Record<string, string> = { High: "text-rose-600 bg-rose-50", Medium: "text-amber-600 bg-amber-50", Low: "text-slate-500 bg-slate-100" };
                return (
                  <div key={e.label} className={cn("flex items-center gap-3 group cursor-pointer p-1.5 rounded-lg transition-colors", dark ? "hover:bg-slate-700" : "hover:bg-slate-50")}>
                    <span className="text-lg flex-shrink-0">{e.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium truncate", txt)}>{e.label}</p>
                      <p className={cn("text-[10px]", muted)}>{e.date}</p>
                    </div>
                    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0", pClr[e.priority])}>{e.priority}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Stats */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <h3 className={cn("text-sm font-semibold mb-3", txt)}>Campus Status</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: "Open Rooms", value: "23", icon: <Building2 size={13} />, color: "text-blue-600 bg-blue-50" },
                { label: "Books Available", value: "148", icon: <BookOpen size={13} />, color: "text-emerald-600 bg-emerald-50" },
                { label: "Faculty Online", value: "12", icon: <Users size={13} />, color: "text-violet-600 bg-violet-50" },
                { label: "Active Alerts", value: "2", icon: <Zap size={13} />, color: "text-amber-600 bg-amber-50" },
              ].map((s) => (
                <div key={s.label} className={cn("rounded-xl p-3 flex flex-col gap-1.5", dark ? "bg-slate-700" : "bg-slate-50")}>
                  <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", s.color)}>{s.icon}</div>
                  <p className={cn("text-lg font-bold leading-none", txt)}>{s.value}</p>
                  <p className={cn("text-[10px] leading-tight", sub)}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts(p => p.filter(t => t.id !== id))} />
      <style>{`
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideInUp {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [dark, setDark] = useState(false);

  return screen === "login"
    ? <LoginScreen onLogin={() => setScreen("dashboard")} />
    : <DashboardScreen dark={dark} setDark={setDark} />;
}
