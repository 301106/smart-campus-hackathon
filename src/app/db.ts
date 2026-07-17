// ─── CampusAI Database Layer ──────────────────────────────────────────────────
// Persists campus state in localStorage (fallback) or remote Supabase database.

import { supabase, isSupabaseConfigured } from "./supabaseClient";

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

// ─── Initial LocalStorage Mock Data ───────────────────────────────────────────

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

// ─── Database Async API Functions ─────────────────────────────────────────────

export const db = {
  // Classrooms
  async getClassrooms(): Promise<Classroom[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("classrooms").select("*").order("id");
        if (error) throw error;
        return data.map(r => ({
          id: r.id,
          capacity: r.capacity,
          floor: r.floor,
          block: r.block,
          availableUntil: r.available_until,
          isBooked: r.is_booked,
          facilities: r.facilities || [],
          navInstructions: r.nav_instructions
        }));
      } catch (e) {
        console.warn("Supabase fetch classrooms failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<Classroom[]>(KEYS.classrooms, INITIAL_CLASSROOMS);
  },

  async bookClassroom(id: string): Promise<Classroom[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("classrooms")
          .update({ is_booked: true, available_until: "Occupied" })
          .eq("id", id);
        if (error) throw error;
        return this.getClassrooms();
      } catch (e) {
        console.warn("Supabase book classroom failed, falling back to LocalStorage:", e);
      }
    }
    const rooms = getStorage<Classroom[]>(KEYS.classrooms, INITIAL_CLASSROOMS);
    const updated = rooms.map(r => r.id === id ? { ...r, isBooked: true, availableUntil: "Occupied" } : r);
    setStorage(KEYS.classrooms, updated);
    return updated;
  },

  async releaseClassroom(id: string): Promise<Classroom[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("classrooms")
          .update({ is_booked: false, available_until: "5:00 PM" })
          .eq("id", id);
        if (error) throw error;
        return this.getClassrooms();
      } catch (e) {
        console.warn("Supabase release classroom failed, falling back to LocalStorage:", e);
      }
    }
    const rooms = getStorage<Classroom[]>(KEYS.classrooms, INITIAL_CLASSROOMS);
    const updated = rooms.map(r => r.id === id ? { ...r, isBooked: false, availableUntil: "5:00 PM" } : r);
    setStorage(KEYS.classrooms, updated);
    return updated;
  },

  // Library
  async getBooks(): Promise<Book[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("books").select("*").order("id");
        if (error) throw error;
        return data.map(b => ({
          id: b.id,
          title: b.title,
          author: b.author,
          rack: b.rack,
          available: b.available,
          category: b.category,
          emoji: b.emoji,
          borrowedDate: b.borrowed_date,
          dueDate: b.due_date
        }));
      } catch (e) {
        console.warn("Supabase fetch books failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<Book[]>(KEYS.books, INITIAL_BOOKS);
  },

  async borrowBook(id: string, days = 7): Promise<Book[]> {
    const nowStr = new Date().toISOString().split("T")[0];
    const due = new Date();
    due.setDate(due.getDate() + days);
    const dueStr = due.toISOString().split("T")[0];

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("books")
          .update({ available: false, borrowed_date: nowStr, due_date: dueStr })
          .eq("id", id);
        if (error) throw error;
        
        // Add notification
        const booksList = await this.getBooks();
        const target = booksList.find(b => b.id === id);
        if (target) {
          await this.addNotification(
            "Book Borrowed",
            `You have borrowed '${target.title}'. Please return by ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`,
            "success"
          );
        }
        return booksList;
      } catch (e) {
        console.warn("Supabase borrow book failed, falling back to LocalStorage:", e);
      }
    }

    const books = getStorage<Book[]>(KEYS.books, INITIAL_BOOKS);
    const updated = books.map(b => b.id === id ? {
      ...b,
      available: false,
      borrowedDate: nowStr,
      dueDate: dueStr
    } : b);
    setStorage(KEYS.books, updated);

    const targetBook = books.find(b => b.id === id);
    if (targetBook) {
      await this.addNotification(
        "Book Borrowed",
        `You have borrowed '${targetBook.title}'. Please return it by ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`,
        "success"
      );
    }
    return updated;
  },

  async returnBook(id: string): Promise<Book[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("books")
          .update({ available: true, borrowed_date: null, due_date: null })
          .eq("id", id);
        if (error) throw error;

        const booksList = await this.getBooks();
        const target = booksList.find(b => b.id === id);
        if (target) {
          await this.addNotification(
            "Book Returned",
            `You have successfully returned '${target.title}'. Thank you!`,
            "success"
          );
        }
        return booksList;
      } catch (e) {
        console.warn("Supabase return book failed, falling back to LocalStorage:", e);
      }
    }

    const books = getStorage<Book[]>(KEYS.books, INITIAL_BOOKS);
    const targetBook = books.find(b => b.id === id);
    const updated = books.map(b => b.id === id ? {
      ...b,
      available: true,
      borrowedDate: undefined,
      dueDate: undefined
    } : b);
    setStorage(KEYS.books, updated);

    if (targetBook) {
      await this.addNotification(
        "Book Returned",
        `You have successfully returned '${targetBook.title}'. Thank you!`,
        "success"
      );
    }
    return updated;
  },

  // Faculty
  async getFaculty(): Promise<FacultyMember[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("faculty").select("*").order("id");
        if (error) throw error;
        return data.map(f => ({
          id: f.id,
          name: f.name,
          dept: f.dept,
          office: f.office,
          available: f.available,
          emoji: f.emoji,
          email: f.email,
          officeHours: f.office_hours,
          appointments: f.appointments || []
        }));
      } catch (e) {
        console.warn("Supabase fetch faculty failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<FacultyMember[]>(KEYS.faculty, INITIAL_FACULTY);
  },

  async bookAppointment(facultyId: string, time: string, purpose: string): Promise<FacultyMember[]> {
    const list = await this.getFaculty();
    const target = list.find(f => f.id === facultyId);
    if (!target) return list;

    const newApt: Appointment = {
      id: "APT-" + Math.floor(1000 + Math.random() * 9000),
      time,
      purpose,
      status: "pending"
    };

    const newApts = [...target.appointments, newApt];

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("faculty")
          .update({ appointments: newApts })
          .eq("id", facultyId);
        if (error) throw error;

        await this.addNotification(
          "Appointment Requested",
          `Appointment request with ${target.name} submitted for ${time}.`,
          "info"
        );
        return this.getFaculty();
      } catch (e) {
        console.warn("Supabase book appointment failed, falling back to LocalStorage:", e);
      }
    }

    const updated = list.map(f => f.id === facultyId ? { ...f, appointments: newApts } : f);
    setStorage(KEYS.faculty, updated);
    await this.addNotification(
      "Appointment Requested",
      `Appointment request with ${target.name} submitted for ${time}.`,
      "info"
    );
    return updated;
  },

  async cancelAppointment(facultyId: string, appointmentId: string): Promise<FacultyMember[]> {
    const list = await this.getFaculty();
    const target = list.find(f => f.id === facultyId);
    if (!target) return list;

    const newApts = target.appointments.map(a => a.id === appointmentId ? { ...a, status: "cancelled" as const } : a);

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("faculty")
          .update({ appointments: newApts })
          .eq("id", facultyId);
        if (error) throw error;
        return this.getFaculty();
      } catch (e) {
        console.warn("Supabase cancel appointment failed, falling back to LocalStorage:", e);
      }
    }

    const updated = list.map(f => f.id === facultyId ? { ...f, appointments: newApts } : f);
    setStorage(KEYS.faculty, updated);
    return updated;
  },

  // Complaints
  async getComplaints(): Promise<Complaint[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("complaints").select("*").order("date_submitted");
        if (error) throw error;
        return data.map(c => ({
          id: c.id,
          title: c.title,
          category: c.category,
          location: c.location,
          priority: c.priority,
          status: c.status,
          description: c.description,
          dateSubmitted: c.date_submitted,
          updates: c.updates || []
        }));
      } catch (e) {
        console.warn("Supabase fetch complaints failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<Complaint[]>(KEYS.complaints, INITIAL_COMPLAINTS);
  },

  async addComplaint(title: string, category: string, location: string, priority: "Low" | "Medium" | "High", description: string): Promise<Complaint> {
    const newId = "CMP-2026-" + Math.floor(1000 + Math.random() * 9000);
    const dateStr = new Date().toISOString();
    const newComplaint: Complaint = {
      id: newId,
      title,
      category,
      location,
      priority,
      status: "Open",
      description,
      dateSubmitted: dateStr,
      updates: [
        { id: "u-init", status: "Open", text: `Complaint registered. Category: ${category}. Assigned to maintenance.`, date: dateStr }
      ]
    };

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("complaints").insert({
          id: newId,
          title,
          category,
          location,
          priority,
          status: "Open",
          description,
          date_submitted: dateStr,
          updates: newComplaint.updates
        });
        if (error) throw error;
        
        await this.addNotification(
          "Complaint Registered",
          `Complaint ${newId} regarding '${title}' has been submitted successfully.`,
          "success"
        );
        return newComplaint;
      } catch (e) {
        console.warn("Supabase insert complaint failed, falling back to LocalStorage:", e);
      }
    }

    const complaints = getStorage<Complaint[]>(KEYS.complaints, INITIAL_COMPLAINTS);
    setStorage(KEYS.complaints, [...complaints, newComplaint]);
    await this.addNotification(
      "Complaint Registered",
      `Complaint ${newId} regarding '${title}' has been submitted successfully.`,
      "success"
    );
    return newComplaint;
  },

  async addComplaintUpdate(id: string, status: "Open" | "In Progress" | "Resolved", text: string): Promise<Complaint[]> {
    const list = await this.getComplaints();
    const target = list.find(c => c.id === id);
    if (!target) return list;

    const newUpdate: ComplaintUpdate = {
      id: "u-" + Math.floor(Math.random() * 10000),
      status,
      text,
      date: new Date().toISOString()
    };
    const newUpdates = [...target.updates, newUpdate];

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("complaints")
          .update({ status, updates: newUpdates })
          .eq("id", id);
        if (error) throw error;

        await this.addNotification(
          "Complaint Status Updated",
          `Your complaint ${id} status is now ${status}.`,
          status === "Resolved" ? "success" : "info"
        );
        return this.getComplaints();
      } catch (e) {
        console.warn("Supabase update complaint failed, falling back to LocalStorage:", e);
      }
    }

    const updated = list.map(c => c.id === id ? { ...c, status, updates: newUpdates } : c);
    setStorage(KEYS.complaints, updated);
    await this.addNotification(
      "Complaint Status Updated",
      `Your complaint ${id} status is now ${status}.`,
      status === "Resolved" ? "success" : "info"
    );
    return updated;
  },

  // Assignments
  async getAssignments(): Promise<Assignment[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("assignments").select("*").order("due");
        if (error) throw error;
        return data.map(a => ({
          id: a.id,
          subject: a.subject,
          title: a.title,
          due: a.due,
          priority: a.priority,
          status: a.status,
          emoji: a.emoji,
          submissionText: a.submission_text,
          submissionDate: a.submission_date
        }));
      } catch (e) {
        console.warn("Supabase fetch assignments failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<Assignment[]>(KEYS.assignments, INITIAL_ASSIGNMENTS);
  },

  async submitAssignment(id: string, text: string): Promise<Assignment[]> {
    const nowStr = new Date().toISOString();
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("assignments")
          .update({ status: "Pending", submission_text: text, submission_date: nowStr })
          .eq("id", id);
        if (error) throw error;

        const list = await this.getAssignments();
        const target = list.find(a => a.id === id);
        if (target) {
          await this.addNotification(
            "Assignment Submitted",
            `Submitted successfully: '${target.title}'. Status: Pending grading.`,
            "success"
          );
        }
        return list;
      } catch (e) {
        console.warn("Supabase submit assignment failed, falling back to LocalStorage:", e);
      }
    }

    const list = getStorage<Assignment[]>(KEYS.assignments, INITIAL_ASSIGNMENTS);
    const updated = list.map(a => a.id === id ? {
      ...a,
      status: "Pending" as const,
      submissionText: text,
      submissionDate: nowStr
    } : a);
    setStorage(KEYS.assignments, updated);

    const task = list.find(a => a.id === id);
    if (task) {
      await this.addNotification(
        "Assignment Submitted",
        `Submitted successfully: '${task.title}'. Status: Pending grading.`,
        "success"
      );
    }
    return updated;
  },

  async updateAssignmentStatus(id: string, status: Assignment["status"]): Promise<Assignment[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("assignments")
          .update({ status })
          .eq("id", id);
        if (error) throw error;
        return this.getAssignments();
      } catch (e) {
        console.warn("Supabase update assignment status failed, falling back to LocalStorage:", e);
      }
    }
    const list = getStorage<Assignment[]>(KEYS.assignments, INITIAL_ASSIGNMENTS);
    const updated = list.map(a => a.id === id ? { ...a, status } : a);
    setStorage(KEYS.assignments, updated);
    return updated;
  },

  // User & Attendance
  async getUserProfile(): Promise<UserProfile> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("user_profile").select("*").eq("id", "21CSB045").single();
        if (error) throw error;
        return {
          id: data.id,
          name: data.name,
          dept: data.dept,
          year: data.year,
          email: data.email,
          avatar: data.avatar,
          attendance: data.attendance || []
        };
      } catch (e) {
        console.warn("Supabase fetch user profile failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<UserProfile>(KEYS.user, INITIAL_USER);
  },

  async updateAttendanceRecord(subjectName: string, attendedDelta: number, totalDelta: number): Promise<UserProfile> {
    const profile = await this.getUserProfile();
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

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("user_profile")
          .update({ attendance: updatedAttendance })
          .eq("id", "21CSB045");
        if (error) throw error;
        return { ...profile, attendance: updatedAttendance };
      } catch (e) {
        console.warn("Supabase update attendance failed, falling back to LocalStorage:", e);
      }
    }

    const updatedProfile = { ...profile, attendance: updatedAttendance };
    setStorage(KEYS.user, updatedProfile);
    return updatedProfile;
  },

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.from("notifications").select("*").order("date", { ascending: false });
        if (error) throw error;
        return data.map(n => ({
          id: n.id,
          title: n.title,
          message: n.message,
          date: n.date,
          read: n.read,
          type: n.type
        }));
      } catch (e) {
        console.warn("Supabase fetch notifications failed, falling back to LocalStorage:", e);
      }
    }
    return getStorage<Notification[]>(KEYS.notifications, INITIAL_NOTIFICATIONS);
  },

  async markNotificationRead(id: string): Promise<Notification[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("notifications")
          .update({ read: true })
          .eq("id", id);
        if (error) throw error;
        return this.getNotifications();
      } catch (e) {
        console.warn("Supabase mark notification read failed, falling back to LocalStorage:", e);
      }
    }
    const notifs = getStorage<Notification[]>(KEYS.notifications, INITIAL_NOTIFICATIONS);
    const updated = notifs.map(n => n.id === id ? { ...n, read: true } : n);
    setStorage(KEYS.notifications, updated);
    return updated;
  },

  async addNotification(title: string, message: string, type: Notification["type"] = "info"): Promise<Notification> {
    const newId = "NOTIF-" + Math.floor(1000 + Math.random() * 9000);
    const timeStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const newNotif: Notification = {
      id: newId,
      title,
      message,
      date: timeStr,
      read: false,
      type
    };

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("notifications").insert({
          id: newId,
          title,
          message,
          date: timeStr,
          read: false,
          type
        });
        if (error) throw error;
        return newNotif;
      } catch (e) {
        console.warn("Supabase insert notification failed, falling back to LocalStorage:", e);
      }
    }

    const notifs = getStorage<Notification[]>(KEYS.notifications, INITIAL_NOTIFICATIONS);
    setStorage(KEYS.notifications, [newNotif, ...notifs]);
    return newNotif;
  },

  async clearNotifications(): Promise<Notification[]> {
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from("notifications").delete().neq("id", "");
        if (error) throw error;
        return [];
      } catch (e) {
        console.warn("Supabase delete notifications failed, falling back to LocalStorage:", e);
      }
    }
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
  async resetAll(): Promise<void> {
    if (isSupabaseConfigured()) {
      try {
        // Drop and truncate tables is done via raw query or script,
        // so we'll just log caution or clear local mock fallbacks.
        console.info("Supabase configured; please run migration file to clear/reset live DB.");
      } catch (e) {
        console.warn("Supabase reset failed:", e);
      }
    }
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
