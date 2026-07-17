// ─── CampusAI Database Layer ──────────────────────────────────────────────────
// Persists campus state in localStorage to simulate a database.

export interface Classroom {
  id: string;
  capacity: number;
  floor: string;
  block: string;
  availableUntil: string;
  isBooked: boolean;
  facilities: string[];
  navInstructions: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  rack: string;
  available: boolean;
  category: string;
  emoji: string;
  borrowedDate?: string;
  dueDate?: string;
}

export interface Appointment {
  id: string;
  time: string;
  purpose: string;
  status: "approved" | "pending" | "cancelled";
}

export interface FacultyMember {
  id: string;
  name: string;
  dept: string;
  office: string;
  available: boolean;
  emoji: string;
  email: string;
  officeHours: string;
  appointments: Appointment[];
}

export interface ComplaintUpdate {
  id: string;
  status: string;
  text: string;
  date: string;
}

export interface Complaint {
  id: string;
  title: string;
  category: string;
  location: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  description: string;
  dateSubmitted: string;
  updates: ComplaintUpdate[];
}

export interface Assignment {
  id: string;
  subject: string;
  title: string;
  due: string;
  priority: "Low" | "Medium" | "High";
  status: "Not Started" | "In Progress" | "Pending" | "Completed";
  emoji: string;
  submissionText?: string;
  submissionDate?: string;
}

export interface SubjectAttendance {
  name: string;
  attended: number;
  total: number;
  pct: number;
  color: string;
}

export interface UserProfile {
  id: string;
  name: string;
  dept: string;
  year: string;
  email: string;
  avatar: string;
  attendance: SubjectAttendance[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: "info" | "success" | "warning";
}

export interface ChatMessage {
  id: number;
  role: "user" | "ai";
  text: string;
  time: string;
  type?: string;
  typing?: boolean;
}

// ─── Initial Mock Data ────────────────────────────────────────────────────────

const INITIAL_CLASSROOMS: Classroom[] = [
  { id: "C304", capacity: 60, floor: "3rd Floor", block: "Block C", availableUntil: "2:20 PM", isBooked: false, facilities: ["Projector", "AC", "Whiteboard"], navInstructions: "Take Elevator C to the 3rd floor, turn right, Room 304 is the second door on the left." },
  { id: "B212", capacity: 40, floor: "2nd Floor", block: "Block B", availableUntil: "3:10 PM", isBooked: false, facilities: ["AC", "Smart Board"], navInstructions: "Go to Block B, take stairs to the 2nd floor, turn left, Room 212 is straight ahead." },
  { id: "A105", capacity: 80, floor: "1st Floor", block: "Block A", availableUntil: "4:00 PM", isBooked: false, facilities: ["Projector", "Sound System", "Interactive Display"], navInstructions: "Enter Block A main entrance, pass the admin office, Room 105 is on the ground floor next to the lounge." },
  { id: "D401", capacity: 50, floor: "4th Floor", block: "Block D", availableUntil: "1:20 PM", isBooked: true, facilities: ["Projector", "Whiteboard"], navInstructions: "Block D, take the west elevators to 4th floor, Room 401 is at the end of the corridor." },
  { id: "C102", capacity: 120, floor: "1st Floor", block: "Block C", availableUntil: "5:00 PM", isBooked: false, facilities: ["Projector", "Sound System", "Dual Screens"], navInstructions: "Block C ground floor, immediately to the right of the central atrium." },
];

const INITIAL_BOOKS: Book[] = [
  { id: "B001", title: "Operating Systems Concepts", author: "Abraham Silberschatz", rack: "C-12", available: true, category: "Computer Science", emoji: "📘" },
  { id: "B002", title: "Computer Networks", author: "Andrew S. Tanenbaum", rack: "B-08", available: false, category: "Computer Science", emoji: "📗", borrowedDate: "2026-07-10", dueDate: "2026-07-20" },
  { id: "B003", title: "Introduction to Algorithms", author: "Thomas H. Cormen", rack: "C-05", available: true, category: "Computer Science", emoji: "📙" },
  { id: "B004", title: "Database System Concepts", author: "Silberschatz & Korth", rack: "D-03", available: true, category: "Computer Science", emoji: "📕" },
  { id: "B005", title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell", rack: "E-10", available: true, category: "Artificial Intelligence", emoji: "📓" },
  { id: "B006", title: "Design Patterns", author: "Gang of Four", rack: "A-15", available: true, category: "Software Engineering", emoji: "📒" },
];

const INITIAL_FACULTY: FacultyMember[] = [
  { id: "F001", name: "Dr. Rajesh Kumar", dept: "Computer Science & Engineering", office: "Block A, Room 201", available: true, emoji: "👨‍🏫", email: "rajesh.kumar@university.edu", officeHours: "Mon/Wed 2:00 PM - 4:00 PM", appointments: [] },
  { id: "F002", name: "Prof. Meena Iyer", dept: "Information Technology", office: "Block B, Room 105", available: false, emoji: "👩‍🏫", email: "meena.iyer@university.edu", officeHours: "Tue/Thu 10:30 AM - 12:00 PM", appointments: [] },
  { id: "F003", name: "Dr. Anil Sharma", dept: "Computer Science & Engineering", office: "Block A, Room 208", available: true, emoji: "👨‍🏫", email: "anil.sharma@university.edu", officeHours: "Friday 1:00 PM - 3:00 PM", appointments: [] },
  { id: "F004", name: "Prof. Sarah Jenkins", dept: "Electronics & Communication", office: "Block C, Room 302", available: true, emoji: "👩‍🏫", email: "sarah.j@university.edu", officeHours: "Wed/Fri 11:00 AM - 12:30 PM", appointments: [] },
];

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: "CMP-2024-0847",
    title: "Air Conditioner Not Working",
    category: "Maintenance",
    location: "Block A, Lab 201",
    priority: "Medium",
    status: "Open",
    description: "The AC in the back corner of CSE Lab 201 is making a loud noise and blowing warm air. Students are finding it difficult to work.",
    dateSubmitted: "2026-07-17T14:30:00Z",
    updates: [
      { id: "u1", status: "Open", text: "Complaint registered. Assigned to maintenance division.", date: "2026-07-17T14:35:00Z" }
    ]
  }
];

const INITIAL_ASSIGNMENTS: Assignment[] = [
  { id: "A001", subject: "Operating Systems", title: "Process Scheduling Lab", due: "Tomorrow, 11:59 PM", priority: "High", status: "Pending", emoji: "💻" },
  { id: "A002", subject: "DBMS", title: "ER Diagram — Hospital System", due: "Jul 20, 11:59 PM", priority: "Medium", status: "In Progress", emoji: "🗄" },
  { id: "A003", subject: "Computer Networks", title: "TCP/IP Protocol Report", due: "Jul 22, 11:59 PM", priority: "Low", status: "Not Started", emoji: "🌐" },
  { id: "A004", subject: "Data Structures", title: "Red-Black Trees Implementation", due: "Jul 25, 11:59 PM", priority: "High", status: "Completed", emoji: "🌳", submissionText: "Implemented Red-Black Tree with standard insertions, deletions, and rotation corrections. Passed all unit tests.", submissionDate: "2026-07-15T18:22:00Z" },
];

const INITIAL_USER: UserProfile = {
  id: "21CSB045",
  name: "Hemanth",
  dept: "Computer Science & Engineering",
  year: "3rd Year",
  email: "hemanth.21csb045@student.university.edu",
  avatar: "H",
  attendance: [
    { name: "Data Structures", attended: 23, total: 25, pct: 92, color: "#2563EB" },
    { name: "Operating Systems", attended: 17, total: 20, pct: 85, color: "#10B981" },
    { name: "DBMS", attended: 14, total: 18, pct: 78, color: "#F59E0B" },
    { name: "Computer Networks", attended: 10, total: 14, pct: 71, color: "#EF4444" },
  ]
};

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: "N001", title: "Attendance Warning", message: "Your attendance in Computer Networks is 71%, which is below the threshold of 75%. Please attend the upcoming classes to avoid losing credits.", date: "10:00 AM", read: false, type: "warning" },
  { id: "N002", title: "Library Book Due Tomorrow", message: "Your borrowed book 'Computer Networks' by Tanenbaum is due for return by July 20.", date: "Yesterday", read: false, type: "info" },
  { id: "N003", title: "Complaint Update", message: "Your complaint CMP-2024-0847 'Air Conditioner Not Working' status is updated to Open.", date: "2 days ago", read: true, type: "success" }
];

const INITIAL_MESSAGES: ChatMessage[] = [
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

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  classrooms: "campus_ai_classrooms",
  books: "campus_ai_books",
  faculty: "campus_ai_faculty",
  complaints: "campus_ai_complaints",
  assignments: "campus_ai_assignments",
  user: "campus_ai_user",
  notifications: "campus_ai_notifications",
  chatHistory: "campus_ai_chathistory",
};

// Helper to get from local storage
function getStorage<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultValue;
  }
}

// Helper to set to local storage
function setStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── Database API Functions ───────────────────────────────────────────────────

export const db = {
  // Classrooms
  getClassrooms(): Classroom[] {
    return getStorage<Classroom[]>(KEYS.classrooms, INITIAL_CLASSROOMS);
  },
  bookClassroom(id: string): Classroom[] {
    const rooms = this.getClassrooms();
    const updated = rooms.map(r => r.id === id ? { ...r, isBooked: true, availableUntil: "Occupied" } : r);
    setStorage(KEYS.classrooms, updated);
    return updated;
  },
  releaseClassroom(id: string): Classroom[] {
    const rooms = this.getClassrooms();
    const updated = rooms.map(r => r.id === id ? { ...r, isBooked: false, availableUntil: "5:00 PM" } : r);
    setStorage(KEYS.classrooms, updated);
    return updated;
  },

  // Library
  getBooks(): Book[] {
    return getStorage<Book[]>(KEYS.books, INITIAL_BOOKS);
  },
  borrowBook(id: string, days = 7): Book[] {
    const books = this.getBooks();
    const now = new Date();
    const due = new Date();
    due.setDate(now.getDate() + days);
    
    const updated = books.map(b => b.id === id ? {
      ...b,
      available: false,
      borrowedDate: now.toISOString().split("T")[0],
      dueDate: due.toISOString().split("T")[0]
    } : b);
    
    setStorage(KEYS.books, updated);

    // Add to notifications
    const targetBook = books.find(b => b.id === id);
    if (targetBook) {
      this.addNotification(
        "Book Borrowed",
        `You have borrowed '${targetBook.title}'. Please return it by ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`,
        "success"
      );
    }
    
    return updated;
  },
  returnBook(id: string): Book[] {
    const books = this.getBooks();
    const targetBook = books.find(b => b.id === id);
    const updated = books.map(b => b.id === id ? {
      ...b,
      available: true,
      borrowedDate: undefined,
      dueDate: undefined
    } : b);
    setStorage(KEYS.books, updated);

    if (targetBook) {
      this.addNotification(
        "Book Returned",
        `You have successfully returned '${targetBook.title}'. Thank you!`,
        "success"
      );
    }
    return updated;
  },

  // Faculty
  getFaculty(): FacultyMember[] {
    return getStorage<FacultyMember[]>(KEYS.faculty, INITIAL_FACULTY);
  },
  bookAppointment(facultyId: string, time: string, purpose: string): FacultyMember[] {
    const faculty = this.getFaculty();
    const newAppointment: Appointment = {
      id: "APT-" + Math.floor(1000 + Math.random() * 9000),
      time,
      purpose,
      status: "pending"
    };
    const updated = faculty.map(f => {
      if (f.id === facultyId) {
        return {
          ...f,
          appointments: [...f.appointments, newAppointment]
        };
      }
      return f;
    });
    setStorage(KEYS.faculty, updated);

    const fMember = faculty.find(f => f.id === facultyId);
    if (fMember) {
      this.addNotification(
        "Appointment Requested",
        `Appointment request with ${fMember.name} submitted for ${time}.`,
        "info"
      );
    }
    
    return updated;
  },
  cancelAppointment(facultyId: string, appointmentId: string): FacultyMember[] {
    const faculty = this.getFaculty();
    const updated = faculty.map(f => {
      if (f.id === facultyId) {
        return {
          ...f,
          appointments: f.appointments.map(a => a.id === appointmentId ? { ...a, status: "cancelled" as const } : a)
        };
      }
      return f;
    });
    setStorage(KEYS.faculty, updated);
    return updated;
  },

  // Complaints
  getComplaints(): Complaint[] {
    return getStorage<Complaint[]>(KEYS.complaints, INITIAL_COMPLAINTS);
  },
  addComplaint(title: string, category: string, location: string, priority: "Low" | "Medium" | "High", description: string): Complaint {
    const complaints = this.getComplaints();
    const newComplaint: Complaint = {
      id: "CMP-2026-" + Math.floor(1000 + Math.random() * 9000),
      title,
      category,
      location,
      priority,
      status: "Open",
      description,
      dateSubmitted: new Date().toISOString(),
      updates: [
        { id: "u-init", status: "Open", text: `Complaint registered. Category: ${category}. Assigned to maintenance.`, date: new Date().toISOString() }
      ]
    };
    setStorage(KEYS.complaints, [...complaints, newComplaint]);
    
    this.addNotification(
      "Complaint Registered",
      `Complaint ${newComplaint.id} regarding '${title}' has been submitted successfully.`,
      "success"
    );

    return newComplaint;
  },
  addComplaintUpdate(id: string, status: "Open" | "In Progress" | "Resolved", text: string): Complaint[] {
    const complaints = this.getComplaints();
    const updated = complaints.map(c => {
      if (c.id === id) {
        const newUpdate: ComplaintUpdate = {
          id: "u-" + Math.floor(Math.random() * 10000),
          status,
          text,
          date: new Date().toISOString()
        };
        return {
          ...c,
          status,
          updates: [...c.updates, newUpdate]
        };
      }
      return c;
    });
    setStorage(KEYS.complaints, updated);

    this.addNotification(
      "Complaint Status Updated",
      `Your complaint ${id} status is now ${status}.`,
      status === "Resolved" ? "success" : "info"
    );

    return updated;
  },

  // Assignments
  getAssignments(): Assignment[] {
    return getStorage<Assignment[]>(KEYS.assignments, INITIAL_ASSIGNMENTS);
  },
  submitAssignment(id: string, text: string): Assignment[] {
    const list = this.getAssignments();
    const updated = list.map(a => a.id === id ? {
      ...a,
      status: "Pending" as const,
      submissionText: text,
      submissionDate: new Date().toISOString()
    } : a);
    setStorage(KEYS.assignments, updated);

    const task = list.find(a => a.id === id);
    if (task) {
      this.addNotification(
        "Assignment Submitted",
        `Submitted successfully: '${task.title}'. Status: Pending grading.`,
        "success"
      );
    }
    return updated;
  },
  updateAssignmentStatus(id: string, status: Assignment["status"]): Assignment[] {
    const list = this.getAssignments();
    const updated = list.map(a => a.id === id ? { ...a, status } : a);
    setStorage(KEYS.assignments, updated);
    return updated;
  },

  // User & Attendance
  getUserProfile(): UserProfile {
    return getStorage<UserProfile>(KEYS.user, INITIAL_USER);
  },
  updateAttendanceRecord(subjectName: string, attendedDelta: number, totalDelta: number): UserProfile {
    const profile = this.getUserProfile();
    const updatedAttendance = profile.attendance.map(sub => {
      if (sub.name === subjectName) {
        const newAttended = Math.max(0, sub.attended + attendedDelta);
        const newTotal = Math.max(newAttended, sub.total + totalDelta);
        const newPct = newTotal > 0 ? Math.round((newAttended / newTotal) * 100) : 0;
        return {
          ...sub,
          attended: newAttended,
          total: newTotal,
          pct: newPct
        };
      }
      return sub;
    });
    const updatedProfile = {
      ...profile,
      attendance: updatedAttendance
    };
    setStorage(KEYS.user, updatedProfile);
    return updatedProfile;
  },

  // Notifications
  getNotifications(): Notification[] {
    return getStorage<Notification[]>(KEYS.notifications, INITIAL_NOTIFICATIONS);
  },
  markNotificationRead(id: string): Notification[] {
    const notifs = this.getNotifications();
    const updated = notifs.map(n => n.id === id ? { ...n, read: true } : n);
    setStorage(KEYS.notifications, updated);
    return updated;
  },
  addNotification(title: string, message: string, type: Notification["type"] = "info"): Notification {
    const notifs = this.getNotifications();
    const newNotif: Notification = {
      id: "NOTIF-" + Math.floor(1000 + Math.random() * 9000),
      title,
      message,
      date: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      read: false,
      type
    };
    setStorage(KEYS.notifications, [newNotif, ...notifs]);
    return newNotif;
  },
  clearNotifications(): Notification[] {
    setStorage(KEYS.notifications, []);
    return [];
  },

  // Chat History
  getChatHistory(): ChatMessage[] {
    return getStorage<ChatMessage[]>(KEYS.chatHistory, INITIAL_MESSAGES);
  },
  saveChatHistory(messages: ChatMessage[]): void {
    setStorage(KEYS.chatHistory, messages);
  },
  clearChatHistory(): void {
    setStorage(KEYS.chatHistory, INITIAL_MESSAGES);
  },

  // Reset database entirely
  resetAll(): void {
    localStorage.removeItem(KEYS.classrooms);
    localStorage.removeItem(KEYS.books);
    localStorage.removeItem(KEYS.faculty);
    localStorage.removeItem(KEYS.complaints);
    localStorage.removeItem(KEYS.assignments);
    localStorage.removeItem(KEYS.user);
    localStorage.removeItem(KEYS.notifications);
    localStorage.removeItem(KEYS.chatHistory);
  }
};
