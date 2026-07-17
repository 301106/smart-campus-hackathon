import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Send, Mic, Paperclip, Bell, Search, Settings, Moon, Sun,
  ChevronRight, MapPin, Navigation, BookOpen, AlertCircle,
  BarChart2, Calendar, Clock, CloudSun, BookMarked, CheckCircle2,
  Sparkles, GraduationCap, Bot, User, Eye, EyeOff, ArrowRight,
  X, Zap, Shield, Building2, MessageSquare, MoreHorizontal,
  Plus, Home, Users, FileText, Check, Trash2, ExternalLink, Filter,
  LogOut, Edit2, Menu
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  db,
  Classroom,
  Book,
  FacultyMember,
  Complaint,
  Assignment,
  UserProfile,
  Notification as DBNotification,
  ChatMessage
} from "./db";

// ─── Utilities ───────────────────────────────────────────────────────────────

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}

function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// ─── AI Response Helper ───────────────────────────────────────────────────────

function detectIntent(text: string): { text: string; type: string } | null {
  const t = text.toLowerCase();
  if (t.includes("classroom") || t.includes("room") || t.includes("free hour") || t.includes("class")) {
    return {
      text: "I searched for available rooms. Here are the active classrooms for study or booking:",
      type: "rooms",
    };
  }
  if (t.includes("library") || t.includes("book") || t.includes("borrow") || t.includes("read")) {
    return {
      text: "Here is the search result from the university library catalogs. You can borrow direct here:",
      type: "library",
    };
  }
  if (t.includes("attendance") || t.includes("percentage") || t.includes("bunk")) {
    return {
      text: "Here's your current attendance sheet. Maintain at least 75% to appear in exams.",
      type: "attendance",
    };
  }
  if (t.includes("faculty") || t.includes("professor") || t.includes("teacher") || t.includes("office")) {
    return {
      text: "Here's the availability status of key faculty members from your department:",
      type: "faculty",
    };
  }
  if (t.includes("complaint") || t.includes("report") || t.includes("issue") || t.includes("ac not working")) {
    return {
      text: "I retrieved your submitted complaints. You can submit new ones from the Complaints panel.",
      type: "complaint",
    };
  }
  if (t.includes("assignment") || t.includes("deadline") || t.includes("due") || t.includes("lab")) {
    return {
      text: "Here are your pending assignments. Start and submit them directly.",
      type: "assignment",
    };
  }
  return null;
}

// ─── Toast System ─────────────────────────────────────────────────────────────

interface Toast {
  id: number;
  message: string;
  variant: "success" | "info" | "error";
}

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
  const [id, setId] = useState("21CSB045");
  const [pw, setPw] = useState("password");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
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
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 1200);
  };

  return (
    <div className="min-h-screen flex bg-slate-905" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-[52%] bg-gradient-to-br from-[#1E40AF] via-[#2563EB] to-[#7C3AED] relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-violet-400/10 blur-3xl" />
          <div className="absolute -bottom-16 left-1/4 w-64 h-64 rounded-full bg-blue-300/10 blur-3xl" />
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        </div>

        <div className="relative z-10 flex flex-col h-full p-12 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-white text-xl font-bold tracking-tight">CampusAI</span>
          </div>

          <div className="my-auto py-8">
            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
              Your AI-Powered<br />
              <span className="text-blue-200">Smart Campus</span><br />
              Assistant
            </h1>
            <p className="text-blue-200 text-base leading-relaxed max-w-sm">
              One unified, intelligent interface for everything on campus — classrooms, library books, attendance management, faculty slots, complaints registration, and submission tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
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
        <div className="lg:hidden flex items-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">Campus<span className="text-blue-600">AI</span></span>
        </div>

        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">
            <div className="mb-7">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-200">
                <GraduationCap size={24} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
              <p className="text-slate-500 text-sm">Sign in to your university account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="flex items-center gap-2.5">
                <button type="button" onClick={() => setRemember(v => !v)}
                  className={cn("w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0",
                    remember ? "bg-blue-600 border-blue-600" : "border-slate-300 hover:border-blue-400"
                  )}>
                  {remember && <CheckCircle2 size={12} className="text-white" />}
                </button>
                <span className="text-sm text-slate-600">Remember me for 30 days</span>
              </div>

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

          <div className="mt-5 flex items-center justify-center gap-2 text-slate-400">
            <Shield size={14} />
            <p className="text-xs">Secure login using your university credentials</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────

export type AppTab = "Dashboard" | "Classrooms" | "Library" | "Faculty" | "Assignments" | "Complaints";

export default function App() {
  const [screen, setScreen] = useState<"login" | "dashboard">("login");
  const [dark, setDark] = useState(false);

  return screen === "login"
    ? <LoginScreen onLogin={() => setScreen("dashboard")} />
    : <DashboardScreen dark={dark} setDark={setDark} onLogout={() => setScreen("login")} />;
}

function DashboardScreen({ dark, setDark, onLogout }: { dark: boolean; setDark: (v: boolean) => void; onLogout: () => void }) {
  // DB States (Initialized with static layouts, populated in useEffect on mount)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => ({
    id: "21CSB045", name: "Hemanth", dept: "Computer Science & Engineering", year: "3rd Year", email: "", avatar: "H", attendance: []
  }));
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [notifications, setNotifications] = useState<DBNotification[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => db.getChatHistory());

  // Custom Editable Hero Sub-Message
  const [heroMessage, setHeroMessage] = useState<string>(() => {
    return localStorage.getItem("campus_ai_hero_msg") || 
      "Your database-backed university companion. Ask the chatbot anything or navigate tabs to manage records.";
  });

  // Interactive UI states
  const [activeTab, setActiveTab] = useState<AppTab>("Dashboard");
  const [input, setInput] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Menu dropdowns & editing states
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [editingHero, setEditingHero] = useState(false);
  const [tempHeroMsg, setTempHeroMsg] = useState(heroMessage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals state
  const [navRoom, setNavRoom] = useState<Classroom | null>(null);
  const [bookingFaculty, setBookingFaculty] = useState<FacultyMember | null>(null);
  const [submittingAssignment, setSubmittingAssignment] = useState<Assignment | null>(null);
  const [viewingAssignment, setViewingAssignment] = useState<Assignment | null>(null);

  // Load database content asynchronously on component mounting
  const refreshDbStates = useCallback(async () => {
    try {
      const [p, r, b, f, c, a, n] = await Promise.all([
        db.getUserProfile(),
        db.getClassrooms(),
        db.getBooks(),
        db.getFaculty(),
        db.getComplaints(),
        db.getAssignments(),
        db.getNotifications()
      ]);
      setUserProfile(p);
      setClassrooms(r);
      setBooks(b);
      setFaculty(f);
      setComplaints(c);
      setAssignments(a);
      setNotifications(n);
    } catch (e) {
      console.error("Database connection refresh failed:", e);
    }
  }, []);

  useEffect(() => {
    refreshDbStates();
  }, [refreshDbStates]);

  // Click outside listener for dropdowns
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Time ticker
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = time.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync scroll on chat history change
  useEffect(() => {
    if (activeTab === "Dashboard") {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  // Sync chat history to localStorage
  useEffect(() => {
    db.saveChatHistory(messages);
  }, [messages]);

  const addToast = useCallback((message: string, variant: Toast["variant"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, message, variant }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  // Profile save changes handler
  const handleSaveProfile = async (updatedProfile: UserProfile) => {
    localStorage.setItem("campus_ai_user", JSON.stringify(updatedProfile));
    setUserProfile(updatedProfile);
    await refreshDbStates();
    addToast("Profile details updated successfully!", "success");
    setProfileEditOpen(false);
  };

  // Hero sub-message save handler
  const handleSaveHeroMessage = () => {
    localStorage.setItem("campus_ai_hero_msg", tempHeroMsg);
    setHeroMessage(tempHeroMsg);
    setEditingHero(false);
    addToast("Hero sub-message customized!", "success");
  };

  // Database actions wrapped with refresh & alerts
  const handleBookRoom = useCallback(async (id: string) => {
    const room = classrooms.find(r => r.id === id);
    if (!room) return;
    if (room.isBooked) {
      await db.releaseClassroom(id);
      addToast(`Booking cancelled for Room ${id}`, "info");
    } else {
      await db.bookClassroom(id);
      addToast(`Successfully booked Room ${id}`, "success");
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    }
    await refreshDbStates();
  }, [classrooms, refreshDbStates, addToast]);

  const handleBorrowBook = useCallback(async (id: string) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    if (book.available) {
      await db.borrowBook(id);
      addToast(`Borrowed '${book.title}' successfully!`, "success");
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    } else {
      await db.returnBook(id);
      addToast(`Returned '${book.title}' successfully!`, "success");
    }
    await refreshDbStates();
  }, [books, refreshDbStates, addToast]);

  const handleCreateAppointment = useCallback(async (facultyId: string, timeSlot: string, purpose: string) => {
    await db.bookAppointment(facultyId, timeSlot, purpose);
    addToast("Appointment request submitted!", "success");
    setBookingFaculty(null);
    await refreshDbStates();
  }, [refreshDbStates, addToast]);

  const handleCancelAppointment = useCallback(async (facultyId: string, aptId: string) => {
    await db.cancelAppointment(facultyId, aptId);
    addToast("Appointment request cancelled", "info");
    await refreshDbStates();
  }, [refreshDbStates, addToast]);

  const handleStartAssignment = useCallback(async (id: string) => {
    await db.updateAssignmentStatus(id, "In Progress");
    addToast("Assignment marked In Progress", "info");
    await refreshDbStates();
  }, [refreshDbStates, addToast]);

  const handleSubmitAssignmentText = useCallback(async (id: string, text: string) => {
    await db.submitAssignment(id, text);
    setSubmittingAssignment(null);
    addToast("Assignment submitted successfully!", "success");
    confetti({ particleCount: 60, spread: 80 });

    // Mock grade feedback loop after 4 seconds
    setTimeout(async () => {
      await db.updateAssignmentStatus(id, "Completed");
      await db.addNotification(
        "Assignment Graded!",
        `Your submission for '${assignments.find(a => a.id === id)?.title}' has been evaluated: A+ (10/10).`,
        "success"
      );
      await refreshDbStates();
      addToast("New grade notification received!", "info");
    }, 4500);

    await refreshDbStates();
  }, [assignments, refreshDbStates, addToast]);

  const handleAddComplaintSubmit = useCallback(async (title: string, category: string, location: string, priority: "Low" | "Medium" | "High", desc: string) => {
    const created = await db.addComplaint(title, category, location, priority, desc);
    addToast(`Complaint ${created.id} registered!`, "success");
    await refreshDbStates();

    // Mock status update after 6 seconds
    setTimeout(async () => {
      await db.addComplaintUpdate(created.id, "In Progress", "Technician assigned. Inspection scheduled for tomorrow morning.");
      await refreshDbStates();
    }, 6000);
  }, [refreshDbStates, addToast]);

  const handleResetApp = useCallback(async () => {
    await db.resetAll();
    await refreshDbStates();
    const cleanUser = await db.getUserProfile();
    setUserProfile(cleanUser);
    localStorage.removeItem("campus_ai_hero_msg");
    setHeroMessage("Your database-backed university companion. Ask the chatbot anything or navigate tabs to manage records.");
    setMessages(db.getChatHistory());
    setSettingsOpen(false);
    addToast("Database reset to defaults", "info");
  }, [refreshDbStates, addToast]);

  // Chat engine
  const handleSendMessage = useCallback((text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;

    const userMsgId = Date.now();
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: query,
      time: now(),
      type: "text"
    };

    const aiTypingId = userMsgId + 1;
    const aiTyping: ChatMessage = {
      id: aiTypingId,
      role: "ai",
      text: "",
      time: now(),
      typing: true
    };

    setMessages(prev => [...prev, userMsg, aiTyping]);
    setInput("");

    // Simulate AI thinking and reply
    const intent = detectIntent(query);
    
    // Check if the query is a command to act on something
    let mutatedText = "";
    const lowerQ = query.toLowerCase();
    
    // Custom chat borrow command
    const asyncChatMutation = async () => {
      if (lowerQ.includes("borrow")) {
        const target = books.find(b => lowerQ.includes(b.title.toLowerCase()) || lowerQ.includes(b.id.toLowerCase()));
        if (target) {
          if (target.available) {
            await db.borrowBook(target.id);
            mutatedText = `I have updated our library records and borrowed '${target.title}' for you. Check 'Library' tab.`;
          } else {
            mutatedText = `'${target.title}' is already borrowed. You can reserve it or ask when it returns.`;
          }
          await refreshDbStates();
        }
      }
      
      // Custom chat booking command
      if (lowerQ.includes("book") && (lowerQ.includes("room") || lowerQ.includes("classroom"))) {
        const target = classrooms.find(r => lowerQ.includes(r.id.toLowerCase()));
        if (target) {
          if (!target.isBooked) {
            await db.bookClassroom(target.id);
            mutatedText = `I have reserved Room ${target.id} for you. It's now booked.`;
          } else {
            mutatedText = `Room ${target.id} is currently occupied.`;
          }
          await refreshDbStates();
        }
      }
    };

    asyncChatMutation().then(() => {
      setTimeout(() => {
        setMessages(prev => {
          const filtered = prev.filter(m => m.id !== aiTypingId);
          const aiMsg: ChatMessage = {
            id: Date.now() + 2,
            role: "ai",
            text: mutatedText || (intent?.text ?? "I've checked the database for you. Let me know if you would like me to book rooms, check out books, or file maintenance complaints!"),
            time: now(),
            type: intent?.type || "text"
          };
          return [...filtered, aiMsg];
        });
      }, 1500);
    });
  }, [input, books, classrooms, refreshDbStates]);

  // Global search suggestions matches
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    
    const matchedClassrooms = classrooms.filter(r => r.id.toLowerCase().includes(q) || r.block.toLowerCase().includes(q));
    const matchedBooks = books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    const matchedFaculty = faculty.filter(f => f.name.toLowerCase().includes(q) || f.dept.toLowerCase().includes(q));
    const matchedAssignments = assignments.filter(a => a.title.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q));

    return {
      classrooms: matchedClassrooms,
      books: matchedBooks,
      faculty: matchedFaculty,
      assignments: matchedAssignments
    };
  }, [searchQuery, classrooms, books, faculty, assignments]);

  const handleSearchResultClick = (tab: AppTab, queryVal?: string) => {
    setActiveTab(tab);
    setSearchQuery("");
    setSearchOpen(false);
    if (queryVal) {
      addToast(`Navigated to ${tab} matching: ${queryVal}`, "info");
    }
  };

  // UI styling classes based on theme
  const bg = dark ? "bg-slate-900" : "bg-[#F8FAFC]";
  const card = dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100 shadow-sm";
  const txt = dark ? "text-slate-100" : "text-slate-900";
  const sub = dark ? "text-slate-400" : "text-slate-500";
  const muted = dark ? "text-slate-500" : "text-slate-400";
  const divider = dark ? "border-slate-700" : "border-slate-100";
  const inputBg = dark ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900";

  const navItems = [
    { label: "Dashboard" as AppTab, icon: <Home size={16} /> },
    { label: "Classrooms" as AppTab, icon: <Building2 size={16} /> },
    { label: "Library" as AppTab, icon: <BookOpen size={16} /> },
    { label: "Faculty" as AppTab, icon: <Users size={16} /> },
    { label: "Assignments" as AppTab, icon: <Calendar size={16} /> },
    { label: "Complaints" as AppTab, icon: <AlertCircle size={16} /> },
  ];

  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  return (
    <div className={cn("min-h-screen flex flex-col transition-colors duration-200", bg)} style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      
      {/* ─── Header ───────────────────────────────────────────────────────────── */}
      <header className={cn(
        "sticky top-0 z-40 border-b",
        dark ? "bg-slate-900/90 border-slate-800 backdrop-blur-md" : "bg-white/80 border-slate-100 backdrop-blur-md shadow-sm"
      )}>
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Hamburger for mobile navigation support */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-355 mr-1"
              title="Open Navigation"
            >
              <Menu size={18} />
            </button>
            
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab("Dashboard")}>
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200">
                <Sparkles size={15} className="text-white" />
              </div>
              <span className={cn("text-lg font-bold tracking-tight", txt)}>
                Campus<span className="text-blue-600">AI</span>
              </span>
            </div>
          </div>

          {/* Navigation Menu - Hidden on screens below xl (1280px) to prevent overlap */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((n) => (
              <button key={n.label} onClick={() => setActiveTab(n.label)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                  activeTab === n.label
                    ? "bg-blue-600 text-white shadow-sm"
                    : dark ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800" : "text-slate-655 hover:text-slate-950 hover:bg-slate-100"
                )}>
                {n.icon}{n.label}
              </button>
            ))}
          </nav>

          {/* Header Controls */}
          <div className="flex items-center gap-2">
            
            {/* Global Search Bar */}
            <div className="relative hidden md:block">
              <div className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all duration-200 cursor-text",
                searchOpen ? "w-64 ring-2 ring-blue-500/20 border-blue-500" : "w-44",
                dark ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
              )}>
                <Search size={14} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search campus..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
                  onFocus={() => setSearchOpen(true)}
                  className="bg-transparent border-none outline-none text-xs w-full"
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(""); setSearchOpen(false); }} className="text-slate-400 hover:text-slate-600">
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Search Results Dropdown */}
              {searchOpen && searchResults && (
                <div className={cn("absolute right-0 mt-2 w-80 rounded-2xl shadow-xl border p-4 z-50 overflow-y-auto max-h-96", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                  <div className="flex justify-between items-center mb-3">
                    <span className={cn("text-xs font-bold uppercase tracking-wider", muted)}>Search Results</span>
                    <button onClick={() => setSearchOpen(false)} className={cn("text-xs", muted)}><X size={14} /></button>
                  </div>
                  <div className="space-y-4">
                    {/* Classrooms */}
                    {searchResults.classrooms.length > 0 && (
                      <div>
                        <p className={cn("text-[10px] font-semibold mb-1 uppercase tracking-wider", muted)}>Classrooms</p>
                        {searchResults.classrooms.map(r => (
                          <div key={r.id} onClick={() => handleSearchResultClick("Classrooms", r.id)}
                            className={cn("p-1.5 rounded-lg text-xs cursor-pointer flex justify-between", dark ? "hover:bg-slate-750" : "hover:bg-slate-50")}>
                            <span className={txt}>Room {r.id} ({r.block})</span>
                            <span className={r.isBooked ? "text-rose-500" : "text-emerald-500"}>{r.isBooked ? "Booked" : "Available"}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Books */}
                    {searchResults.books.length > 0 && (
                      <div>
                        <p className={cn("text-[10px] font-semibold mb-1 uppercase tracking-wider", muted)}>Library Books</p>
                        {searchResults.books.map(b => (
                          <div key={b.id} onClick={() => handleSearchResultClick("Library", b.title)}
                            className={cn("p-1.5 rounded-lg text-xs cursor-pointer flex justify-between", dark ? "hover:bg-slate-750" : "hover:bg-slate-50")}>
                            <span className={cn("truncate max-w-[180px]", txt)}>{b.title}</span>
                            <span className={muted}>{b.author}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Faculty */}
                    {searchResults.faculty.length > 0 && (
                      <div>
                        <p className={cn("text-[10px] font-semibold mb-1 uppercase tracking-wider", muted)}>Faculty</p>
                        {searchResults.faculty.map(f => (
                          <div key={f.id} onClick={() => handleSearchResultClick("Faculty", f.name)}
                            className={cn("p-1.5 rounded-lg text-xs cursor-pointer flex justify-between", dark ? "hover:bg-slate-750" : "hover:bg-slate-50")}>
                            <span className={txt}>{f.name}</span>
                            <span className={f.available ? "text-emerald-500" : "text-rose-500"}>{f.available ? "Free" : "Busy"}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Assignments */}
                    {searchResults.assignments.length > 0 && (
                      <div>
                        <p className={cn("text-[10px] font-semibold mb-1 uppercase tracking-wider", muted)}>Assignments</p>
                        {searchResults.assignments.map(a => (
                          <div key={a.id} onClick={() => handleSearchResultClick("Assignments", a.title)}
                            className={cn("p-1.5 rounded-lg text-xs cursor-pointer flex justify-between", dark ? "hover:bg-slate-750" : "hover:bg-slate-50")}>
                            <span className={cn("truncate max-w-[180px]", txt)}>{a.title}</span>
                            <span className={muted}>{a.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {Object.values(searchResults).every(arr => arr.length === 0) && (
                      <p className="text-center text-xs text-slate-400 py-3">No matching records found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Dark Mode Theme Switcher */}
            <button onClick={() => setDark(!dark)}
              className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                dark ? "bg-slate-800 text-amber-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notification Bell with Isolated Relative Dropdown Wrapper */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)}
                className={cn("relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                  dark ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}>
                <Bell size={16} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </button>

              {notifOpen && (
                <div className={cn("absolute right-0 mt-2 w-80 rounded-2xl shadow-xl border p-4 z-50", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                  <div className="flex justify-between items-center mb-3">
                    <h4 className={cn("text-xs font-bold uppercase tracking-wider", txt)}>Notifications</h4>
                    <div className="flex gap-2">
                      <button onClick={async () => { await db.clearNotifications(); await refreshDbStates(); addToast("Cleared notifications", "info"); }} className="text-[10px] text-rose-500 hover:underline">Clear all</button>
                      <button onClick={() => setNotifOpen(false)} className={cn("text-[10px]", muted)}>Close</button>
                    </div>
                  </div>
                  <div className="space-y-2.5 max-h-72 overflow-y-auto scrollbar-none">
                    {notifications.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 py-4">No new alerts.</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} onClick={async () => { await db.markNotificationRead(n.id); await refreshDbStates(); }}
                          className={cn("p-2.5 rounded-xl border text-left cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700/50",
                            n.read ? "opacity-60 border-slate-100 dark:border-slate-850" : "border-blue-100 bg-blue-50/20 dark:bg-slate-750/30"
                          )}>
                          <div className="flex justify-between items-center mb-1">
                            <span className={cn("text-xs font-semibold", txt)}>{n.title}</span>
                            <span className={cn("text-[9px]", muted)}>{n.date}</span>
                          </div>
                          <p className={cn("text-[11px] leading-tight", sub)}>{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Settings Gear - Opens settings modal */}
            <button onClick={() => setSettingsOpen(true)}
              className={cn("w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                dark ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}>
              <Settings size={16} />
            </button>

            {/* Profile Dropdown Module */}
            <div className="relative" ref={dropdownRef}>
              <div 
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className={cn("flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-700 cursor-pointer p-1 rounded-lg transition-colors hover:bg-slate-100 dark:hover:bg-slate-800")}
                title="Account Menu"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-md transform transition-transform hover:scale-105">
                  {userProfile.avatar}
                </div>
                <div className="hidden md:block text-left">
                  <p className={cn("text-sm font-semibold leading-none", txt)}>{userProfile.name}</p>
                  <p className={cn("text-[10px] leading-none mt-0.5", muted)}>{userProfile.id}</p>
                </div>
              </div>

              {/* Profile Dropdown List */}
              {profileMenuOpen && (
                <div className={cn("absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl border p-2 z-[60] text-left animate-slide-in", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className={cn("text-xs font-bold leading-tight", txt)}>{userProfile.name}</p>
                    <p className={cn("text-[10px] text-slate-400")}>{userProfile.email}</p>
                    <p className={cn("text-[9px] font-semibold mt-1 text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded inline-block")}>
                      {userProfile.dept}
                    </p>
                  </div>
                  
                  <div className="p-1 space-y-0.5 mt-1">
                    <button 
                      onClick={() => { setProfileEditOpen(true); setProfileMenuOpen(false); }}
                      className={cn("w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors", dark ? "hover:bg-slate-800 text-slate-350" : "hover:bg-slate-50 text-slate-755")}
                    >
                      <User size={13} /> View & Edit Profile
                    </button>
                    
                    <button 
                      onClick={() => { setSettingsOpen(true); setProfileMenuOpen(false); }}
                      className={cn("w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors", dark ? "hover:bg-slate-800 text-slate-355" : "hover:bg-slate-50 text-slate-755")}
                    >
                      <Settings size={13} /> System Preferences
                    </button>
                    
                    <button 
                      onClick={async () => { await handleResetApp(); setProfileMenuOpen(false); }}
                      className={cn("w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors text-rose-500", dark ? "hover:bg-rose-955/20" : "hover:bg-rose-50")}
                    >
                      <Trash2 size={13} /> Reset Databases
                    </button>
                    
                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                    
                    <button 
                      onClick={() => { setProfileMenuOpen(false); onLogout(); }}
                      className={cn("w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-955/30")}
                    >
                      <LogOut size={13} /> Sign Out Account
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* ─── Body Layout ──────────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-6 grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
        
        {/* Left Side Content - Renders different tabs dynamically */}
        <main className="flex flex-col gap-6 min-w-0">
          
          {activeTab === "Dashboard" && (
            <div className="flex flex-col gap-6">
              
              {/* Interactive Hero Banner */}
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 p-8 text-white shadow-lg group">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
                  <div className="absolute -bottom-8 left-12 w-40 h-40 rounded-full bg-violet-400/20 blur-3xl" />
                  <div className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
                </div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-4">
                  <div className="flex-1 text-left">
                    <p className="text-blue-200 text-sm font-medium mb-1">{dateStr}</p>
                    
                    {/* Editable Profile Hook in Greeting */}
                    <h1 
                      onClick={() => setProfileEditOpen(true)}
                      className="text-3xl font-bold tracking-tight mb-2 cursor-pointer flex items-center gap-2 hover:text-blue-200 transition-colors group/title"
                      title="Click to edit profile"
                    >
                      Hi, {userProfile.name} 👋
                      <Edit2 size={14} className="opacity-0 group-hover/title:opacity-100 transition-opacity" />
                    </h1>

                    {/* Customizable Welcome Message */}
                    {editingHero ? (
                      <div className="mt-2 flex flex-col gap-2 max-w-lg bg-black/20 p-3 rounded-2xl backdrop-blur-md">
                        <textarea
                          value={tempHeroMsg}
                          onChange={(e) => setTempHeroMsg(e.target.value)}
                          className="bg-transparent text-sm text-white outline-none border-none resize-none h-16 w-full font-sans"
                          placeholder="Type your custom hero message..."
                        />
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingHero(false)} className="px-3 py-1 bg-white/10 hover:bg-white/20 text-xs font-semibold rounded-lg">Cancel</button>
                          <button onClick={handleSaveHeroMessage} className="px-3 py-1 bg-white text-blue-700 hover:bg-slate-100 text-xs font-bold rounded-lg">Save</button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => { setTempHeroMsg(heroMessage); setEditingHero(true); }}
                        className="relative cursor-pointer hover:bg-white/10 p-2 -ml-2 rounded-xl transition-all max-w-xl group/desc flex items-start gap-2"
                        title="Click to edit message"
                      >
                        <p className="text-blue-150 text-sm leading-relaxed">{heroMessage}</p>
                        <Edit2 size={12} className="opacity-0 group-hover/desc:opacity-100 transition-opacity text-blue-200 mt-1 flex-shrink-0" />
                      </div>
                    )}

                    {/* Quick profile / sign out triggers directly in Hero */}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      <button 
                        onClick={() => setProfileEditOpen(true)}
                        className="px-3.5 py-1.5 bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-xs font-bold rounded-xl flex items-center gap-1.5 backdrop-blur-md border border-white/10"
                      >
                        <User size={12} /> Edit Profile
                      </button>
                      <button 
                        onClick={onLogout}
                        className="px-3.5 py-1.5 bg-rose-600/80 hover:bg-rose-600 active:scale-95 transition-all text-xs font-bold rounded-xl flex items-center gap-1.5 border border-rose-500/20"
                      >
                        <LogOut size={12} /> Sign Out
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0 text-right">
                    <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 shadow-md border border-white/5">
                      <p className="text-2xl font-bold leading-none">{timeStr}</p>
                      <p className="text-blue-200 text-[10px] mt-1.5 uppercase tracking-wider font-bold">Live Campus Clock</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Sync Active</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Action Hub */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className={cn("text-xs font-semibold uppercase tracking-wider", muted)}>Quick Commands</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {[
                    { emoji: "🏫", label: "Find Rooms", action: () => handleSearchResultClick("Classrooms") },
                    { emoji: "📚", label: "Library Search", action: () => handleSearchResultClick("Library") },
                    { emoji: "👨‍🏫", label: "Faculty Hub", action: () => handleSearchResultClick("Faculty") },
                    { emoji: "📅", label: "Assignments", action: () => handleSearchResultClick("Assignments") },
                    { emoji: "📝", label: "File Complaint", action: () => handleSearchResultClick("Complaints") },
                    { emoji: "💬", label: "Start Chat", action: () => { setInput("Check my attendance percentage"); addToast("Suggestion loaded", "info"); } },
                  ].map((a, i) => (
                    <button key={i} onClick={a.action}
                      className={cn("group border rounded-xl p-3 flex flex-col items-center gap-2 text-center transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95",
                        dark ? "bg-slate-800 border-slate-700 hover:bg-slate-750" : "bg-white border-slate-100 hover:bg-slate-50"
                      )}>
                      <span className="text-2xl leading-none">{a.emoji}</span>
                      <span className={cn("text-[11px] font-semibold", dark ? "text-slate-300" : "text-slate-700")}>{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Unified Chat Module */}
              <div className={cn("flex flex-col rounded-3xl border overflow-hidden shadow-sm", card)} style={{ minHeight: 480, maxHeight: 580 }}>
                
                {/* Chat Header */}
                <div className={cn("flex items-center gap-3 px-5 py-3.5 border-b flex-shrink-0", divider)}>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shadow-sm">
                    <Bot size={17} className="text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={cn("text-sm font-semibold", txt)}>CampusAI Chat Assistant</p>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                      <p className="text-[11px] text-emerald-600 font-semibold">Online · Direct Database Access</p>
                    </div>
                  </div>
                  <button onClick={() => { db.clearChatHistory(); setMessages(db.getChatHistory()); addToast("Chat reset", "info"); }}
                    className={cn("flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-colors",
                      dark ? "border-slate-700 text-slate-400 hover:bg-slate-700" : "border-slate-200 text-slate-650 hover:bg-slate-50"
                    )}>
                    Reset
                  </button>
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 scrollbar-none">
                  {messages.map((m) => (
                    <div key={m.id} className={cn("flex gap-3", m.role === "ai" ? "flex-row" : "flex-row-reverse")}>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-sm",
                        m.role === "ai" ? "bg-gradient-to-br from-blue-600 to-violet-600" : "bg-gradient-to-br from-emerald-500 to-teal-600"
                      )}>
                        {m.role === "ai" ? <Bot size={14} /> : <User size={14} />}
                      </div>
                      <div className={cn("flex flex-col gap-1", m.role === "ai" ? "items-start" : "items-end", "max-w-[85%]")}>
                        {m.typing ? (
                          <div className={cn("rounded-2xl rounded-tl-sm border px-4 py-2.5", dark ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-100 text-slate-400")}>
                            <div className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
                              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
                              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className={cn(
                              "rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm text-left",
                              m.role === "ai"
                                ? cn("rounded-tl-sm", dark ? "bg-slate-800 border border-slate-700 text-slate-100" : "bg-white border-slate-100 text-slate-800")
                                : "bg-blue-600 text-white rounded-tr-sm"
                            )}>
                              {m.text}
                            </div>
                            
                            {/* Interactive Room Cards inside Chat */}
                            {m.type === "rooms" && (
                              <div className="flex flex-col gap-2 mt-2 w-full min-w-[280px]">
                                {classrooms.slice(0, 3).map(r => (
                                  <div key={r.id} className={cn("rounded-xl border p-3 flex items-center justify-between", dark ? "bg-slate-800/80 border-slate-700" : "bg-white border-slate-100 shadow-sm")}>
                                    <div className="text-left">
                                      <p className={cn("text-xs font-bold", txt)}>Room {r.id} ({r.floor})</p>
                                      <p className={cn("text-[10px]", muted)}>Cap: {r.capacity} · {r.block}</p>
                                    </div>
                                    <button onClick={() => handleBookRoom(r.id)}
                                      className={cn("px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all",
                                        r.isBooked ? "bg-rose-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
                                      )}>
                                      {r.isBooked ? "Release" : "Book"}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Interactive Library Books inside Chat */}
                            {m.type === "library" && (
                              <div className="flex flex-col gap-2 mt-2 w-full min-w-[280px]">
                                {books.slice(0, 3).map(b => (
                                  <div key={b.id} className={cn("rounded-xl border p-3 flex items-center justify-between", dark ? "bg-slate-800/80 border-slate-700" : "bg-white border-slate-100 shadow-sm")}>
                                    <div className="flex gap-2 items-center text-left">
                                      <span className="text-xl">{b.emoji}</span>
                                      <div>
                                        <p className={cn("text-xs font-bold leading-tight truncate max-w-[150px]", txt)}>{b.title}</p>
                                        <p className={cn("text-[9px]", muted)}>{b.author}</p>
                                      </div>
                                    </div>
                                    <button onClick={() => handleBorrowBook(b.id)}
                                      className={cn("px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all",
                                        b.available ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500"
                                      )}>
                                      {b.available ? "Borrow" : "Return"}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Interactive Faculty Cards inside Chat */}
                            {m.type === "faculty" && (
                              <div className="flex flex-col gap-2 mt-2 w-full min-w-[280px]">
                                {faculty.slice(0, 3).map(f => (
                                  <div key={f.id} className={cn("rounded-xl border p-3 flex items-center justify-between", dark ? "bg-slate-800/80 border-slate-700" : "bg-white border-slate-100 shadow-sm")}>
                                    <div className="flex gap-2 items-center text-left">
                                      <span className="text-xl">{f.emoji}</span>
                                      <div>
                                        <p className={cn("text-xs font-bold", txt)}>{f.name}</p>
                                        <p className={cn("text-[9px]", muted)}>{f.office}</p>
                                      </div>
                                    </div>
                                    <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded-full",
                                      f.available ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                                    )}>
                                      {f.available ? "Free" : "Busy"}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        <p className={cn("text-[9px]", muted)}>{m.time}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>

                {/* Suggestions Pills */}
                <div className={cn("px-5 pt-2 pb-2 flex gap-1.5 flex-wrap border-t", divider)}>
                  {[
                    "Search Library Concepts",
                    "Is Dr. Rajesh Kumar available?",
                    "Book Room C304",
                    "AC issue in Lab 201"
                  ].map((s) => (
                    <button key={s} onClick={() => setInput(s)}
                      className={cn("text-[10px] px-2.5 py-1.5 rounded-full border font-semibold transition-all hover:-translate-y-px",
                        dark ? "border-slate-750 text-slate-400 hover:bg-slate-750 hover:text-slate-200" : "border-blue-100 bg-blue-50/50 text-blue-700 hover:bg-blue-100"
                      )}>{s}</button>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <div className={cn("px-4 py-3 border-t", divider)}>
                  <div className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-all duration-200",
                    "focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500",
                    inputBg
                  )}>
                    <button className="text-slate-400 hover:text-slate-650 transition-colors"
                      onClick={() => addToast("Mock Document selected for upload", "info")}>
                      <Paperclip size={16} />
                    </button>
                    
                    <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Ask AI: e.g. book room C304, borrow book, check attendance..."
                      className="flex-1 bg-transparent text-xs placeholder:text-slate-400 outline-none min-w-0" />
                    
                    <button onClick={() => { setInput("Check my attendance percentage"); addToast("Voice dictation simulated", "info"); }}
                      className="text-slate-400 hover:text-slate-650 transition-colors">
                      <Mic size={16} />
                    </button>
                    
                    <button onClick={() => handleSendMessage()} disabled={!input.trim()}
                      className="w-7 h-7 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center text-white transition-all duration-150 shadow-sm active:scale-95">
                      <Send size={11} />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ─── TAB: Classrooms ────────────────────────────────────────────────── */}
          {activeTab === "Classrooms" && (
            <div className={cn("rounded-3xl border p-6 shadow-sm", card)}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="text-left">
                  <h2 className={cn("text-xl font-bold", txt)}>Classroom Booking & Navigation</h2>
                  <p className={cn("text-xs", sub)}>Find and reserve vacant research classrooms immediately.</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-slate-700 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-slate-650">
                    Total: {classrooms.length} Rooms
                  </span>
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-slate-650">
                    Vacant: {classrooms.filter(r => !r.isBooked).length} Rooms
                  </span>
                </div>
              </div>

              {/* Classroom Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {classrooms.map((r) => (
                  <div key={r.id} className={cn("border rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-md",
                    r.isBooked ? "bg-rose-50/10 border-rose-100 dark:border-rose-950" : dark ? "bg-slate-800/40 border-slate-700" : "bg-white border-slate-100"
                  )}>
                    <div className="text-left">
                      <div className="flex justify-between items-center mb-2">
                        <span className={cn("text-base font-bold", txt)}>Room {r.id}</span>
                        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full",
                          r.isBooked ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                        )}>
                          {r.isBooked ? "Occupied" : "Vacant"}
                        </span>
                      </div>
                      <p className={cn("text-xs font-semibold", sub)}>{r.floor} · {r.block}</p>
                      <p className={cn("text-xs mt-1", muted)}>Seats capacity: <strong className={txt}>{r.capacity}</strong></p>
                      
                      <div className="flex flex-wrap gap-1 mt-3">
                        {r.facilities.map((f, idx) => (
                          <span key={idx} className={cn("text-[9px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300")}>
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                      <button onClick={() => setNavRoom(r)}
                        className={cn("flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-200 dark:border-slate-700",
                          dark ? "hover:bg-slate-700 text-slate-300" : "hover:bg-slate-550 text-slate-700"
                        )}>
                        <Navigation size={12} /> Route
                      </button>
                      <button onClick={() => handleBookRoom(r.id)}
                        className={cn("flex-1 py-2 rounded-xl text-xs font-semibold text-white transition-all shadow-sm",
                          r.isBooked ? "bg-rose-600 hover:bg-rose-700" : "bg-blue-600 hover:bg-blue-700"
                        )}>
                        {r.isBooked ? "Cancel Booking" : "Reserve Room"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── TAB: Library ───────────────────────────────────────────────────── */}
          {activeTab === "Library" && (
            <div className={cn("rounded-3xl border p-6 shadow-sm", card)}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="text-left">
                  <h2 className={cn("text-xl font-bold", txt)}>Digital Library Desk</h2>
                  <p className={cn("text-xs", sub)}>Borrow books and manage return logs dynamically.</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-slate-700 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-slate-650">
                    Books Checked Out: {books.filter(b => !b.available).length}
                  </span>
                </div>
              </div>

              {/* Book List Grid */}
              <div className="space-y-3">
                {books.map((b) => (
                  <div key={b.id} className={cn("border rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-sm transition-all",
                    dark ? "bg-slate-800/40 border-slate-700" : "bg-white border-slate-100"
                  )}>
                    <div className="flex gap-3 items-center text-left">
                      <div className={cn("w-12 h-14 rounded-xl flex items-center justify-center text-3xl", dark ? "bg-slate-700" : "bg-slate-50 border")}>
                        {b.emoji}
                      </div>
                      <div>
                        <h3 className={cn("text-sm font-bold leading-tight", txt)}>{b.title}</h3>
                        <p className={cn("text-xs", sub)}>By {b.author} · Rack: <strong className={txt}>{b.rack}</strong></p>
                        <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block mt-1",
                          b.available ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" : "bg-rose-100 text-rose-700 dark:bg-rose-955 dark:text-rose-400"
                        )}>
                          {b.available ? "Available" : "Borrowed by me"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {!b.available && b.dueDate && (
                        <div className="text-right hidden sm:block">
                          <p className="text-[10px] text-slate-400 font-semibold uppercase">Due Date</p>
                          <p className={cn("text-xs font-bold text-rose-500")}>{new Date(b.dueDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      <button onClick={() => handleBorrowBook(b.id)}
                        className={cn("w-full sm:w-28 py-2 rounded-xl text-xs font-semibold text-white transition-all shadow-sm",
                          b.available ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-500 hover:bg-slate-600"
                        )}>
                        {b.available ? "Borrow" : "Return Book"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── TAB: Faculty ───────────────────────────────────────────────────── */}
          {activeTab === "Faculty" && (
            <div className={cn("rounded-3xl border p-6 shadow-sm", card)}>
              <div className="mb-6 text-left">
                <h2 className={cn("text-xl font-bold", txt)}>Faculty Directory & Appointments</h2>
                <p className={cn("text-xs", sub)}>Book slots with department advisors and monitor availability.</p>
              </div>

              {/* Faculty Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {faculty.map((f) => (
                  <div key={f.id} className={cn("border rounded-2xl p-4 flex flex-col justify-between transition-all hover:shadow-md",
                    dark ? "bg-slate-800/40 border-slate-700" : "bg-white border-slate-100"
                  )}>
                    <div>
                      <div className="flex justify-between items-start text-left">
                        <div className="flex gap-2.5 items-center">
                          <span className="text-3xl">{f.emoji}</span>
                          <div>
                            <h3 className={cn("text-sm font-bold", txt)}>{f.name}</h3>
                            <p className={cn("text-[10px] leading-tight font-semibold", sub)}>{f.dept}</p>
                          </div>
                        </div>
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full",
                          f.available ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" : "bg-rose-100 text-rose-700 dark:bg-rose-955 dark:text-rose-400"
                        )}>
                          {f.available ? "In Office" : "In Meeting"}
                        </span>
                      </div>

                      <div className="space-y-1.5 mt-4 text-xs text-left">
                        <p className={muted}>Office Room: <strong className={txt}>{f.office}</strong></p>
                        <p className={muted}>Office Hours: <span className={txt}>{f.officeHours}</span></p>
                        <p className={muted}>Email: <a href={`mailto:${f.email}`} className="text-blue-500 hover:underline">{f.email}</a></p>
                      </div>

                      {f.appointments.length > 0 && (
                        <div className="mt-3 bg-slate-100/50 dark:bg-slate-750/30 p-2.5 rounded-xl text-left">
                          <p className={cn("text-[10px] font-bold uppercase", muted)}>Your Bookings</p>
                          {f.appointments.map((a) => (
                            <div key={a.id} className="flex justify-between items-center text-[11px] mt-1 border-b border-dashed border-slate-200 dark:border-slate-700 pb-1">
                              <span className={txt}>{a.time} - {a.purpose}</span>
                              <div className="flex items-center gap-1">
                                <span className="font-semibold uppercase text-amber-500">{a.status}</span>
                                <button onClick={() => handleCancelAppointment(f.id, a.id)} className="text-rose-500 hover:underline">Cancel</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button onClick={() => setBookingFaculty(f)}
                      className={cn("w-full py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-sm mt-5")}>
                      Book Appointment Slot
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── TAB: Assignments ────────────────────────────────────────────────── */}
          {activeTab === "Assignments" && (
            <div className={cn("rounded-3xl border p-6 shadow-sm", card)}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="text-left">
                  <h2 className={cn("text-xl font-bold", txt)}>Student Assignments</h2>
                  <p className={cn("text-xs", sub)}>Submit laboratory assignments and track evaluated scores.</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-slate-650">
                    Graded: {assignments.filter(a => a.status === "Completed").length} Tasks
                  </span>
                </div>
              </div>

              {/* Assignment Stack */}
              <div className="space-y-3">
                {assignments.map((a) => (
                  <div key={a.id} className={cn("border rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-sm transition-all",
                    dark ? "bg-slate-800/40 border-slate-700" : "bg-white border-slate-100"
                  )}>
                    <div className="flex gap-3 items-center text-left">
                      <span className="text-2xl">{a.emoji}</span>
                      <div>
                        <h3 className={cn("text-sm font-bold", txt)}>{a.title}</h3>
                        <p className={cn("text-xs", sub)}>{a.subject} · Due: <strong className={txt}>{a.due}</strong></p>
                        <div className="flex gap-1.5 items-center mt-1">
                          <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase",
                            a.priority === "High" ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"
                          )}>
                            Priority: {a.priority}
                          </span>
                          <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase",
                            a.status === "Completed" ? "bg-emerald-100 text-emerald-700" :
                            a.status === "Pending" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700"
                          )}>
                            {a.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      {a.status === "Completed" && (
                        <button onClick={() => setViewingAssignment(a)}
                          className={cn("w-full sm:w-28 py-2 rounded-xl text-xs font-semibold border transition-colors",
                            dark ? "border-slate-700 hover:bg-slate-700 text-slate-350" : "border-slate-200 hover:bg-slate-50 text-slate-700"
                          )}>
                          View Grades
                        </button>
                      )}
                      {a.status === "Not Started" && (
                        <button onClick={() => handleStartAssignment(a.id)}
                          className="w-full sm:w-28 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-sm">
                          Start Work
                        </button>
                      )}
                      {a.status === "In Progress" && (
                        <button onClick={() => setSubmittingAssignment(a)}
                          className="w-full sm:w-28 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-sm">
                          Submit Work
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── TAB: Complaints ────────────────────────────────────────────────── */}
          {activeTab === "Complaints" && (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
              
              {/* Form Card */}
              <div className={cn("rounded-3xl border p-6 shadow-sm text-left", card)}>
                <h2 className={cn("text-xl font-bold mb-4", txt)}>Submit Maintenance Complaint</h2>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const data = new FormData(target);
                  const title = data.get("title") as string;
                  const category = data.get("category") as string;
                  const location = data.get("location") as string;
                  const priority = data.get("priority") as "Low" | "Medium" | "High";
                  const desc = data.get("desc") as string;
                  if (!title || !desc) {
                    addToast("Fill in all fields", "error");
                    return;
                  }
                  handleAddComplaintSubmit(title, category, location, priority, desc);
                  target.reset();
                }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Issue Title</label>
                    <input type="text" name="title" placeholder="e.g. AC cooling malfunctioning"
                      className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none focus:border-blue-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                      <select name="category" className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-150">
                        <option>Maintenance</option>
                        <option>IT Support</option>
                        <option>Sanitation</option>
                        <option>Security</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                      <select name="priority" className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-150">
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Location Details</label>
                    <input type="text" name="location" placeholder="e.g. Block A, Lab 201"
                      className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none focus:border-blue-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Detailed Description</label>
                    <textarea name="desc" rows={4} placeholder="Describe the problem..."
                      className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none focus:border-blue-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" />
                  </div>
                  <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-sm mt-3">
                    Register Issue
                  </button>
                </form>
              </div>

              {/* Status Tracking Board */}
              <div className="space-y-4">
                <h3 className={cn("text-xs font-semibold uppercase tracking-wider text-left", muted)}>Tracking Board</h3>
                <div className="space-y-3">
                  {complaints.map((c) => (
                    <div key={c.id} className={cn("border rounded-2xl p-4 text-left shadow-sm", card)}>
                      <div className="flex justify-between items-start mb-2">
                        <span className={cn("text-xs font-bold", txt)}>{c.id}</span>
                        <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full uppercase",
                          c.status === "Open" ? "bg-amber-100 text-amber-700" :
                          c.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                        )}>
                          {c.status}
                        </span>
                      </div>
                      <h4 className={cn("text-sm font-bold mb-1", txt)}>{c.title}</h4>
                      <p className={cn("text-[11px]", sub)}>{c.description}</p>
                      <p className={cn("text-[10px] mt-2", muted)}>Loc: <span className={txt}>{c.location}</span> · Pri: <strong className={txt}>{c.priority}</strong></p>
                      
                      {c.updates.length > 0 && (
                        <div className="mt-3 border-t border-slate-100 dark:border-slate-700/50 pt-2.5 space-y-2">
                          <p className={cn("text-[9px] font-bold uppercase text-left", muted)}>Timeline Log</p>
                          {c.updates.map((u, ui) => (
                            <div key={ui} className="text-[10px] pl-2.5 border-l border-blue-500 text-left">
                              <span className={cn("font-bold", txt)}>{u.status}</span>
                              <span className={cn("mx-1.5 text-[9px]", muted)}>{new Date(u.date).toLocaleDateString()}</span>
                              <p className={sub}>{u.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </main>

        {/* ─── Right Sidebar ──────────────────────────────────────────────────── */}
        <aside className="flex flex-col gap-5">
          
          {/* Calendar Widget */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 text-white p-5 shadow-lg">
            <div className="flex items-start justify-between mb-3">
              <div className="text-left">
                <p className="text-3xl font-bold tracking-tight leading-none">{timeStr}</p>
                <p className="text-slate-400 text-xs mt-1.5">{dateStr}</p>
              </div>
              <div className="text-right">
                <CloudSun size={26} className="text-amber-300 ml-auto mb-1" />
                <p className="text-lg font-bold">32°C</p>
                <p className="text-slate-400 text-[10px]">Partly Cloudy</p>
              </div>
            </div>
            <div className="h-px bg-white/10 mb-3" />
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
              <p className="text-slate-355 text-[11px]">Campus services active</p>
            </div>
          </div>

          {/* Quick Stats Panel */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <h3 className={cn("text-sm font-semibold mb-3 border-b pb-2 text-left", txt)}>Sync Dashboard Stats</h3>
            <div className="grid grid-cols-2 gap-2 text-left">
              <div className={cn("rounded-xl p-2.5", dark ? "bg-slate-700/50" : "bg-slate-50")}>
                <p className={cn("text-lg font-bold", txt)}>{classrooms.filter(c => !c.isBooked).length}</p>
                <p className={cn("text-[9px] uppercase font-bold", muted)}>Free Rooms</p>
              </div>
              <div className={cn("rounded-xl p-2.5", dark ? "bg-slate-700/50" : "bg-slate-50")}>
                <p className={cn("text-lg font-bold", txt)}>{books.filter(b => b.available).length}</p>
                <p className={cn("text-[9px] uppercase font-bold", muted)}>Library Books</p>
              </div>
              <div className={cn("rounded-xl p-2.5", dark ? "bg-slate-700/50" : "bg-slate-50")}>
                <p className={cn("text-lg font-bold", txt)}>{faculty.filter(f => f.available).length}</p>
                <p className={cn("text-[9px] uppercase font-bold", muted)}>Free Faculty</p>
              </div>
              <div className={cn("rounded-xl p-2.5", dark ? "bg-slate-700/50" : "bg-slate-50")}>
                <p className={cn("text-lg font-bold", txt)}>{complaints.filter(c => c.status !== "Resolved").length}</p>
                <p className={cn("text-[9px] uppercase font-bold", muted)}>Open Alerts</p>
              </div>
            </div>
          </div>

          {/* Attendance Breakdown Circular Display */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={cn("text-sm font-semibold", txt)}>Attendance Stats</h3>
              <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 px-2 py-0.5 rounded-full">Good</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                <svg width="68" height="68" viewBox="0 0 72 72">
                  <circle cx="36" cy="36" r="28" fill="none" stroke={dark ? "#334155" : "#F1F5F9"} strokeWidth="8" />
                  <circle cx="36" cy="36" r="28" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28 * 0.81} ${2 * Math.PI * 28 * 0.19}`}
                    strokeDashoffset={2 * Math.PI * 28 * 0.25} transform="rotate(-90 36 36)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={cn("text-sm font-bold", txt)}>81%</span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1 text-xs text-left">
                {userProfile.attendance.map((sub, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className={muted}>{sub.name.slice(0, 12)}...</span>
                    <div className="flex gap-1.5 items-center">
                      <span className={cn("font-bold", txt)}>{sub.pct}%</span>
                      <div className="flex flex-col gap-0.5">
                        <button onClick={async () => { await db.updateAttendanceRecord(sub.name, 1, 1); await refreshDbStates(); addToast(`Marked Attended for ${sub.name}`, "success"); }}
                          className="w-3.5 h-3 bg-emerald-500 hover:bg-emerald-600 rounded text-[8px] text-white font-bold leading-none flex items-center justify-center">+</button>
                        <button onClick={async () => { await db.updateAttendanceRecord(sub.name, 0, 1); await refreshDbStates(); addToast(`Marked Absent for ${sub.name}`, "error"); }}
                          className="w-3.5 h-3 bg-rose-500 hover:bg-rose-600 rounded text-[8px] text-white font-bold leading-none flex items-center justify-center">-</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Today's Classes List */}
          <div className={cn("rounded-2xl border p-4 shadow-sm", card)}>
            <h3 className={cn("text-sm font-semibold mb-3 border-b pb-2 text-left", txt)}>Today's Sessions</h3>
            <div className="space-y-2.5 text-left">
              {[
                { title: "Data Structures Lab", time: "2:10 PM", room: "C304", icon: "🌳" },
                { title: "Operating Systems", time: "3:40 PM", room: "A105", icon: "💻" }
              ].map((cItem, ci) => (
                <div key={ci} className="flex items-center gap-3 p-1.5 rounded-lg">
                  <span className="text-xl">{cItem.icon}</span>
                  <div className="text-left flex-1 min-w-0">
                    <h4 className={cn("text-xs font-bold truncate", txt)}>{cItem.title}</h4>
                    <p className={cn("text-[10px]", muted)}>{cItem.time} · Room {cItem.room}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </aside>

      </div>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts(p => p.filter(t => t.id !== id))} />

      {/* ─── DRAWER: Mobile Navigation Side Drawer ─────────────────────────── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          {/* Overlay Backdrop */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-955/60 backdrop-blur-sm transition-opacity duration-300"
          />
          
          {/* Drawer Sidebar Content */}
          <div className={cn(
            "fixed inset-y-0 left-0 w-72 max-w-[80vw] z-50 flex flex-col p-6 shadow-2xl transition-transform duration-300",
            dark ? "bg-slate-900 border-r border-slate-800 text-white" : "bg-white text-slate-900 border-r border-slate-200"
          )}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Sparkles size={15} className="text-white" />
                </div>
                <span className={cn("text-md font-bold tracking-tight", txt)}>CampusAI</span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Profile Brief in Mobile Drawer */}
            <div 
              onClick={() => { setProfileEditOpen(true); setMobileMenuOpen(false); }}
              className="flex gap-3 items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 mb-6 text-left cursor-pointer hover:opacity-90"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-base font-bold shadow-md">
                {userProfile.avatar}
              </div>
              <div className="min-w-0">
                <p className={cn("text-xs font-bold leading-tight truncate", txt)}>{userProfile.name}</p>
                <p className={cn("text-[9px] text-slate-400 truncate")}>{userProfile.id} · {userProfile.dept}</p>
              </div>
            </div>

            {/* Navigation Lists */}
            <div className="flex-1 space-y-1.5 text-left">
              {navItems.map((n) => (
                <button 
                  key={n.label} 
                  onClick={() => { setActiveTab(n.label); setMobileMenuOpen(false); }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all",
                    activeTab === n.label
                      ? "bg-blue-600 text-white shadow-sm"
                      : dark ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800" : "text-slate-655 hover:text-slate-950 hover:bg-slate-100"
                  )}
                >
                  {n.icon}
                  {n.label}
                </button>
              ))}
            </div>

            {/* Settings & Logout footers */}
            <div className="pt-4 border-t border-slate-150 dark:border-slate-800 space-y-1 text-left">
              <button 
                onClick={() => { setSettingsOpen(true); setMobileMenuOpen(false); }}
                className={cn("w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-colors", dark ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-600")}
              >
                <Settings size={15} /> System Settings
              </button>
              <button 
                onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-colors text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-955/20"
              >
                <LogOut size={15} /> Sign Out Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL: View & Edit Profile ────────────────────────────────────── */}
      {profileEditOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-805 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setProfileEditOpen(false)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            <h3 className={cn("text-lg font-bold mb-4", txt)}>My Profile Settings</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const name = fd.get("name") as string;
              const dept = fd.get("dept") as string;
              const year = fd.get("year") as string;
              const email = fd.get("email") as string;
              const avatar = fd.get("avatar") as string;
              if (!name || !email) return;
              handleSaveProfile({
                ...userProfile,
                name,
                dept,
                year,
                email,
                avatar: avatar.charAt(0).toUpperCase() || "H"
              });
            }} className="space-y-4">
              <div className="flex gap-4 items-center mb-2">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-md">
                  {userProfile.avatar}
                </div>
                <div className="flex-1">
                  <p className={cn("text-sm font-semibold", txt)}>{userProfile.name}</p>
                  <p className="text-xs text-slate-400">ID: {userProfile.id}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Avatar Letter</label>
                <input type="text" name="avatar" defaultValue={userProfile.avatar} maxLength={1}
                  className="w-full px-4 py-2 border rounded-xl text-xs dark:bg-slate-900 dark:border-slate-750 dark:text-white font-bold" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                <input type="text" name="name" defaultValue={userProfile.name}
                  className="w-full px-4 py-2 border rounded-xl text-xs dark:bg-slate-900 dark:border-slate-750 dark:text-white" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                <input type="email" name="email" defaultValue={userProfile.email}
                  className="w-full px-4 py-2 border rounded-xl text-xs dark:bg-slate-900 dark:border-slate-750 dark:text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
                  <input type="text" name="dept" defaultValue={userProfile.dept}
                    className="w-full px-4 py-2 border rounded-xl text-xs dark:bg-slate-900 dark:border-slate-750 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Academic Year</label>
                  <select name="year" defaultValue={userProfile.year} className="w-full px-4 py-2 border rounded-xl text-xs dark:bg-slate-900 dark:border-slate-750 dark:text-white outline-none">
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-4 border-t dark:border-slate-700">
                <button type="button" onClick={() => setProfileEditOpen(false)} className={cn("px-4 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-550 dark:hover:bg-slate-700", txt)}>
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Preferences Settings ────────────────────────────────────── */}
      {settingsOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setSettingsOpen(false)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            <h3 className={cn("text-lg font-bold mb-4", txt)}>System Configurations</h3>
            
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <p className="font-bold text-slate-400 uppercase">General Settings</p>
                <div className="flex justify-between items-center py-2 border-b dark:border-slate-750">
                  <span className={txt}>Dark Mode Theme</span>
                  <button onClick={() => setDark(!dark)} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg font-medium text-[11px]">
                    {dark ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <div className="flex justify-between items-center py-2 border-b dark:border-slate-750">
                  <span className={txt}>Account Identity</span>
                  <span className={muted}>{userProfile.id} ({userProfile.year})</span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
                <p className="font-bold text-slate-400 uppercase mb-1">Simulate Database Operations</p>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">Resets all bookings, borrowed catalogs, and submission history back to initial state.</p>
                <div className="flex gap-2">
                  <button onClick={async () => { await handleResetApp(); }}
                    className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors">
                    <Trash2 size={13} /> Reset Databases
                  </button>
                  <button onClick={() => { setSettingsOpen(false); onLogout(); }}
                    className="flex-1 py-2.5 border border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-955/20 text-rose-500 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors">
                    <LogOut size={13} /> Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL: Room Navigation Guide ────────────────────────────────────── */}
      {navRoom && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setNavRoom(null)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            
            <div className="flex gap-3 items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-lg">
                <Navigation size={18} />
              </div>
              <div className="text-left">
                <h3 className={cn("text-base font-bold", txt)}>Route to Room {navRoom.id}</h3>
                <p className="text-xs text-slate-400">{navRoom.floor} · {navRoom.block}</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border dark:border-slate-700 mb-4 text-xs space-y-3 text-left">
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">1</span>
                <p className={sub}>Go to the central campus elevator lobby in <strong>{navRoom.block}</strong>.</p>
              </div>
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">2</span>
                <p className={sub}>{navRoom.navInstructions}</p>
              </div>
            </div>

            <button onClick={() => setNavRoom(null)} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors">
              Got it, start walking
            </button>
          </div>
        </div>
      )}

      {/* ─── MODAL: Book Faculty Appointment ─────────────────────────────────── */}
      {bookingFaculty && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setBookingFaculty(null)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            
            <h3 className={cn("text-base font-bold mb-4", txt)}>Book slot with {bookingFaculty.name}</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const tVal = fd.get("time") as string;
              const pVal = fd.get("purpose") as string;
              if (!tVal || !pVal) return;
              handleCreateAppointment(bookingFaculty.id, tVal, pVal);
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time Slot Selection</label>
                <select name="time" className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100">
                  <option>Tomorrow, 2:30 PM - 3:00 PM</option>
                  <option>Monday, 11:00 AM - 11:30 AM</option>
                  <option>Wednesday, 4:00 PM - 4:30 PM</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Appointment Purpose</label>
                <input type="text" name="purpose" placeholder="e.g. Project Review, Doubt Clearing"
                  className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors mt-2">
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Submit Assignment ───────────────────────────────────────── */}
      {submittingAssignment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-lg rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setSubmittingAssignment(null)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            
            <h3 className={cn("text-base font-bold mb-1", txt)}>Submit Assignment</h3>
            <p className="text-xs text-slate-400 mb-4">{submittingAssignment.subject} — {submittingAssignment.title}</p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const text = fd.get("text") as string;
              if (!text) return;
              handleSubmitAssignmentText(submittingAssignment.id, text);
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Pasted Submission Content (Code/Text)</label>
                <textarea name="text" rows={8} placeholder="Paste your submission content or code here..."
                  className="w-full px-4 py-2.5 rounded-xl border text-xs outline-none focus:border-blue-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 font-mono" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors">
                Submit Final Draft
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: View Assignment Score ────────────────────────────────────── */}
      {viewingAssignment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className={cn("w-full max-w-md rounded-3xl border p-6 text-left shadow-2xl relative", dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
            <button onClick={() => setViewingAssignment(null)} className={cn("absolute right-4 top-4 hover:opacity-70", txt)}><X size={18} /></button>
            
            <h3 className={cn("text-base font-bold mb-1", txt)}>Evaluation Grades</h3>
            <p className="text-xs text-slate-400 mb-4">{viewingAssignment.subject} — {viewingAssignment.title}</p>
            
            <div className="space-y-3 text-xs bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border dark:border-slate-700 mb-4 text-left">
              <div className="flex justify-between items-center">
                <span className={muted}>Status:</span>
                <span className="font-bold text-emerald-500 uppercase">Evaluated</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={muted}>Grade Score:</span>
                <span className={cn("text-base font-bold text-blue-600")}>A+ (10/10)</span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <span className={cn("font-semibold", txt)}>Your Submission:</span>
                <p className="text-[11px] font-mono mt-1 whitespace-pre-wrap max-h-36 overflow-y-auto text-slate-505 bg-white dark:bg-slate-800 p-2 rounded border border-dashed dark:border-slate-700">
                  {viewingAssignment.submissionText || "Sample submitted codebase data"}
                </p>
              </div>
            </div>
            
            <button onClick={() => setViewingAssignment(null)} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors">
              Close Report
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInUp {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
        
        .animate-slide-in {
          animation: slideInUp 0.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

    </div>
  );
}
