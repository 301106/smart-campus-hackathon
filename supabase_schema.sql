-- ─── CampusAI Supabase Database Schema Setup ──────────────────────────────────
-- Copy and run this script in your Supabase Dashboard SQL Editor to set up tables.

-- Drop tables if they exist to start fresh
drop table if exists notifications;
drop table if exists user_profile;
drop table if exists assignments;
drop table if exists complaints;
drop table if exists faculty;
drop table if exists books;
drop table if exists classrooms;

-- 1. Classrooms Table
create table classrooms (
  id text primary key,
  capacity integer not null,
  floor text not null,
  block text not null,
  available_until text not null,
  is_booked boolean default false,
  facilities text[] default '{}',
  nav_instructions text not null
);

-- Insert Mock Classrooms
insert into classrooms (id, capacity, floor, block, available_until, is_booked, facilities, nav_instructions) values
('C304', 60, '3rd Floor', 'Block C', '2:20 PM', false, '{Projector, AC, Whiteboard}', 'Take Elevator C to the 3rd floor, turn right, Room 304 is the second door on the left.'),
('B212', 40, '2nd Floor', 'Block B', '3:10 PM', false, '{AC, "Smart Board"}', 'Go to Block B, take stairs to the 2nd floor, turn left, Room 212 is straight ahead.'),
('A105', 80, '1st Floor', 'Block A', '4:00 PM', false, '{Projector, "Sound System", "Interactive Display"}', 'Enter Block A main entrance, pass the admin office, Room 105 is on the ground floor next to the lounge.'),
('D401', 50, '4th Floor', 'Block D', '1:20 PM', true, '{Projector, Whiteboard}', 'Block D, take the west elevators to 4th floor, Room 401 is at the end of the corridor.'),
('C102', 120, '1st Floor', 'Block C', '5:00 PM', false, '{Projector, "Sound System", "Dual Screens"}', 'Block C ground floor, immediately to the right of the central atrium.');

-- 2. Library Books Table
create table books (
  id text primary key,
  title text not null,
  author text not null,
  rack text not null,
  available boolean default true,
  category text not null,
  emoji text not null,
  borrowed_date text,
  due_date text
);

-- Insert Mock Books
insert into books (id, title, author, rack, available, category, emoji) values
('B001', 'Operating Systems Concepts', 'Abraham Silberschatz', 'C-12', true, 'Computer Science', '📘'),
('B003', 'Introduction to Algorithms', 'Thomas H. Cormen', 'C-05', true, 'Computer Science', '📙'),
('B004', 'Database System Concepts', 'Silberschatz & Korth', 'D-03', true, 'Computer Science', '📕'),
('B005', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell', 'E-10', true, 'Artificial Intelligence', '📓'),
('B006', 'Design Patterns', 'Gang of Four', 'A-15', true, 'Software Engineering', '📒');

insert into books (id, title, author, rack, available, category, emoji, borrowed_date, due_date) values
('B002', 'Computer Networks', 'Andrew S. Tanenbaum', 'B-08', false, 'Computer Science', '📗', '2026-07-10', '2026-07-20');

-- 3. Faculty Table
create table faculty (
  id text primary key,
  name text not null,
  dept text not null,
  office text not null,
  available boolean default true,
  emoji text not null,
  email text not null,
  office_hours text not null,
  appointments jsonb default '[]'::jsonb
);

-- Insert Mock Faculty
insert into faculty (id, name, dept, office, available, emoji, email, office_hours) values
('F001', 'Dr. Rajesh Kumar', 'Computer Science & Engineering', 'Block A, Room 201', true, '👨‍🏫', 'rajesh.kumar@university.edu', 'Mon/Wed 2:00 PM - 4:00 PM'),
('F002', 'Prof. Meena Iyer', 'Information Technology', 'Block B, Room 105', false, '👩‍🏫', 'meena.iyer@university.edu', 'Tue/Thu 10:30 AM - 12:00 PM'),
('F003', 'Dr. Anil Sharma', 'Computer Science & Engineering', 'Block A, Room 208', true, '👨‍🏫', 'anil.sharma@university.edu', 'Friday 1:00 PM - 3:00 PM'),
('F004', 'Prof. Sarah Jenkins', 'Electronics & Communication', 'Block C, Room 302', true, '👩‍🏫', 'sarah.j@university.edu', 'Wed/Fri 11:00 AM - 12:30 PM');

-- 4. Complaints Table
create table complaints (
  id text primary key,
  title text not null,
  category text not null,
  location text not null,
  priority text not null,
  status text default 'Open',
  description text not null,
  date_submitted text not null,
  updates jsonb default '[]'::jsonb
);

-- Insert Mock Complaints
insert into complaints (id, title, category, location, priority, status, description, date_submitted, updates) values
('CMP-2024-0847', 'Air Conditioner Not Working', 'Maintenance', 'Block A, Lab 201', 'Medium', 'Open', 'The AC in the back corner of CSE Lab 201 is making a loud noise and blowing warm air. Students are finding it difficult to work.', '2026-07-17T14:30:00Z', '[{"id": "u1", "text": "Complaint registered. Assigned to maintenance division.", "date": "2026-07-17T14:35:00Z", "status": "Open"}]'::jsonb);

-- 5. Assignments Table
create table assignments (
  id text primary key,
  subject text not null,
  title text not null,
  due text not null,
  priority text not null,
  status text not null,
  emoji text not null,
  submission_text text,
  submission_date text
);

-- Insert Mock Assignments
insert into assignments (id, subject, title, due, priority, status, emoji) values
('A001', 'Operating Systems', 'Process Scheduling Lab', 'Tomorrow, 11:59 PM', 'High', 'Pending', '💻'),
('A002', 'DBMS', 'ER Diagram — Hospital System', 'Jul 20, 11:59 PM', 'Medium', 'In Progress', '🗄'),
('A003', 'Computer Networks', 'TCP/IP Protocol Report', 'Jul 22, 11:59 PM', 'Low', 'Not Started', '🌐');

insert into assignments (id, subject, title, due, priority, status, emoji, submission_text, submission_date) values
('A004', 'Data Structures', 'Red-Black Trees Implementation', 'Jul 25, 11:59 PM', 'High', 'Completed', '🌳', 'Implemented Red-Black Tree with standard insertions, deletions, and rotation corrections. Passed all unit tests.', '2026-07-15T18:22:00Z');

-- 6. User Profile Table
create table user_profile (
  id text primary key,
  name text not null,
  dept text not null,
  year text not null,
  email text not null,
  avatar text not null,
  attendance jsonb default '[]'::jsonb
);

-- Insert Mock User Profile
insert into user_profile (id, name, dept, year, email, avatar, attendance) values
('21CSB045', 'Hemanth', 'Computer Science & Engineering', '3rd Year', 'hemanth.21csb045@student.university.edu', 'H', '[{"pct": 92, "name": "Data Structures", "color": "#2563EB", "total": 25, "attended": 23}, {"pct": 85, "name": "Operating Systems", "color": "#10B981", "total": 20, "attended": 17}, {"pct": 78, "name": "DBMS", "color": "#F59E0B", "total": 18, "attended": 14}, {"pct": 71, "name": "Computer Networks", "color": "#EF4444", "total": 14, "attended": 10}]'::jsonb);

-- 7. Notifications Table
create table notifications (
  id text primary key,
  title text not null,
  message text not null,
  date text not null,
  read boolean default false,
  type text not null
);

-- Insert Mock Notifications
insert into notifications (id, title, message, date, read, type) values
('N001', 'Attendance Warning', 'Your attendance in Computer Networks is 71%, which is below the threshold of 75%. Please attend the upcoming classes to avoid losing credits.', '10:00 AM', false, 'warning'),
('N002', 'Library Book Due Tomorrow', 'Your borrowed book ''Computer Networks'' by Tanenbaum is due for return by July 20.', 'Yesterday', false, 'info'),
('N003', 'Complaint Update', 'Your complaint CMP-2024-0847 ''Air Conditioner Not Working'' status is updated to Open.', '2 days ago', true, 'success');

-- Enable Row Level Security (optional, for simple apps we can disable it or write policies)
alter table classrooms enable row level security;
alter table books enable row level security;
alter table faculty enable row level security;
alter table complaints enable row level security;
alter table assignments enable row level security;
alter table user_profile enable row level security;
alter table notifications enable row level security;

-- Create policies to allow public reads and writes for simplicity
create policy "Allow public read classrooms" on classrooms for select using (true);
create policy "Allow public update classrooms" on classrooms for update using (true);

create policy "Allow public read books" on books for select using (true);
create policy "Allow public update books" on books for update using (true);

create policy "Allow public read faculty" on faculty for select using (true);
create policy "Allow public update faculty" on faculty for update using (true);

create policy "Allow public read complaints" on complaints for select using (true);
create policy "Allow public insert complaints" on complaints for insert with check (true);
create policy "Allow public update complaints" on complaints for update using (true);

create policy "Allow public read assignments" on assignments for select using (true);
create policy "Allow public update assignments" on assignments for update using (true);

create policy "Allow public read user_profile" on user_profile for select using (true);
create policy "Allow public update user_profile" on user_profile for update using (true);

create policy "Allow public read notifications" on notifications for select using (true);
create policy "Allow public insert notifications" on notifications for insert with check (true);
create policy "Allow public update notifications" on notifications for update using (true);
create policy "Allow public delete notifications" on notifications for delete using (true);
