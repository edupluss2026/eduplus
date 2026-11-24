"use client";
import { useSyncExternalStore } from "react";

/**
 * The dummy database. Everything lives in this browser's localStorage, so head office, teachers,
 * accounts and parents all read and change the same records with no backend. Swap these
 * functions for API calls later. The seed is fixed, so every fresh demo starts the same way.
 */

/* ---------- Types ---------- */
export type Grade = "M1" | "4" | "6" | "8";
export type Campus = { id: string; name: string; city: string; capacity: number; principal: string };
export type Klass = { id: string; campusId: string; name: string; grade: Grade; teacherId: string; room: string; cap: number; target: number; admitted: number };
export type Role = "office" | "principal" | "coordinator" | "section" | "teacher" | "montessori" | "accounts" | "inclusion" | "parent" | "student";
export type Staff = {
  id: string; name: string; role: Role; title: string; campusId?: string; subject?: string; present: number; lessonsDue: number; lessonsDone: number;
  /* A section head looks after these grades on their campus */
  grades?: Grade[];
  /* The year's contribution record */
  extra?: number; remedialPlanned?: number; remedialDone?: number; supported?: number; activities?: number; feedback?: { q: string; score: number; responses: number }[];
};
export type KArea = "Admissions" | "Attendance" | "Academics" | "Student performance" | "Teacher performance" | "Parent services" | "School operations" | "Student development";
/** A KPI as management defines it: what it measures, how, how often, who owns it, the target and when it turns red. */
export type Kpi = { key: string; name: string; area: KArea; formula: string; unit: string; target: number; alert: number; better: "higher" | "lower"; owner: string; freq: "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Termly" };
/** The thresholds the automatic red flags use. Head office can change them. */
export type Rules = { hwMiss: number; absRun: number; checkDays: number; queryDays: number; declinePts: number; pendingMax: number; lowFill: number; lowRating: number; escalateDays: number };
export type ClassLog = { id: string; staffId: string; kind: "Extra class" | "Remedial class"; classId: string; date: string; minutes: number; students: number; topic: string; verified: boolean; by?: string };
export type ParentLog = { id: string; campusId: string; kind: "Parent-teacher meeting" | "School visit"; date: string; staffId?: string; who: string; note: string };
export type Observation = { id: string; staffId: string; by: string; date: string; management: number; engagement: number; conduct: number; note: string };
export type FeedbackEntry = { id: string; staffId: string; quarter: string; scores: number[]; at: string; from?: string };
export type Behaviour = { id: string; studentId: string; staffId: string; date: string; kind: "Positive" | "Concern"; category: string; note: string };
/** Every important change, with who made it: settings, decisions, verifications, cover and leave. */
export type Audit = { id: string; at: string; by: string; role: string; action: string; detail: string };
/** A WhatsApp message the system sent a parent. In the demo nothing leaves the browser. */
export type WaMsg = { id: string; parentId: string; phone: string; text: string; kind: string; at: string; status: "Delivered" | "Read" | "Failed" };
export type Test = { id: string; classId: string; subject: string; title: string; date: string };
export type Leave = { id: string; staffId: string; date: string; reason: string; status: "Requested" | "Approved" | "Declined" };
export type Activity = { id: string; classId: string; date: string; kind: "Class activity" | "Project" | "Competition" | "Achievement" | "Event"; title: string; text: string; studentIds?: string[]; by: string; photo?: string };
export type Competition = {
  id: string; name: string; org: string; country: string; recognition: string; ages: string; grades: Grade[]; deadline: string; fee: string; url: string; prep: string;
  sharedBy: string; interested: string[]; results: { studentId: string; result: string }[];
};
export type Student = { id: string; name: string; girl: boolean; classId: string; campusId: string; parentId: string; roll: number; ab: number; joined: string };
export type Parent = { id: string; name: string; phone: string; childIds: string[] };
export type Mark = "P" | "A" | "L" | "?";
export type Topic = { name: string; max: number };
export type Review = { id: string; studentId: string; q: string; topic: number; answer: string; scheme: string; ai: number; max: number; conf: number; why: string; final?: number };
export type Assessment = {
  id: string; classId: string; subject: string; title: string; date: string; topics: Topic[];
  stage: "scanned" | "review" | "released"; marks: Record<string, number[]>; reviews: Review[]; spread: "Low" | "High";
};
export type Homework = { id: string; classId: string; subject: string; title: string; set: string; due: string; subs: Record<string, "done" | "late" | "missing" | "open">; checked?: boolean };
export type Lesson = { id: string; classId: string; date: string; subject: string; topic: string; objectives: string[]; status: "planned" | "taught"; evidence: Record<string, "yes" | "partly" | "no"> };
export type Report = { studentId: string; date: string; objectives: number; tasks: string; participation: string; note: string; home: string; present: Mark };
export type FlagCat = "Academic" | "Attendance" | "Fees" | "Homework" | "Wellbeing" | "Parent service" | "Teacher operations" | "Admissions" | "School operations" | "Behaviour";
export type FlagStatus = "New" | "In review" | "Action planned" | "Resolved" | "Dismissed";
export type Flag = {
  id: string; cat: FlagCat; campusId: string; studentId?: string; staffId?: string; title: string; evidence: string[];
  owner: string; due: string; status: FlagStatus; verified: boolean; created: string; log: { at: string; by: string; text: string }[];
  action?: string; taken?: string; closedOn?: string;
  /* The rule that raised it, so a rule never raises the same flag twice; escalated means it went past its date and moved up to head office */
  rule?: string; escalated?: boolean;
};
export type Plan = {
  id: string; studentId: string; area: string; gap: string; baseline: string; target: string; strategies: string; schedule: string;
  owner: string; start: string; review: string; status: "Active" | "Review due" | "Closed" | "Referred"; restricted: boolean;
  /* Plans suggested from the falling-behind analysis, and the section head's approval */
  source?: "AI"; approvedBy?: string; subject?: string; topic?: string; baselinePct?: number; targetPct?: number;
  sessions: { date: string; note: string; score: string }[];
};
export type Voucher = { id: string; studentId: string; month: string; amount: number; due: string; paid: number; method?: string; paidOn?: string; instalment?: boolean; reminders: number };
export type Request = { id: string; kind: "Request" | "Complaint" | "Supply"; campusId: string; from: string; studentId?: string; subject: string; text: string; owner: string; due: string; status: "Open" | "In progress" | "Resolved"; replies: { by: string; text: string; at: string }[]; opened?: string; resolvedOn?: string; rating?: number; items?: { stockId: string; qty: number }[];
  /* What the parent picked, which decides who answers, and the trail of who it passed through */
  topic?: string; trail?: { at: string; text: string }[] };
export type Thread = { id: string; parentId: string; staffId: string; studentId: string; msgs: { from: "parent" | "staff"; text: string; at: string }[] };
export type ObsStatus = "Achieved" | "Emerging" | "Not yet" | "Not assessed";
export type PlanItem = { id: string; name: string; est: number; mins?: number; status: "todo" | "done" | "deferred"; note?: string };
export type Meeting = { id: string; parentId: string; staffId: string; slot: string; status: "Booked" | "Held" };
export type Notice = { id: string; parentId: string; text: string; at: string; kind: string };
export type Db = {
  v: number; today: string; days: string[];
  campuses: Campus[]; classes: Klass[]; staff: Staff[]; students: Student[]; parents: Parent[];
  att: Record<string, string>; assessments: Assessment[]; homework: Homework[]; lessons: Lesson[]; reports: Report[];
  flags: Flag[]; plans: Plan[]; vouchers: Voucher[]; requests: Request[]; threads: Thread[];
  obs: Record<string, Record<string, ObsStatus>>; planner: PlanItem[]; plannerHistory: { date: string; deferred: string[] }[]; week: { theme: string; sent: boolean };
  meetings: Meeting[]; notices: Notice[];
  /* Parent services this month, per campus, and follow-ups sent to staff */
  ptm: Record<string, number>; visits: Record<string, number>; nudges: { id: string; staffId: string; by: string; text: string; at: string }[];
  /* Today's cover: who is on leave, and who takes each period they would have taught ("classId|period" to a staff id) */
  leaves: Leave[]; cover: Record<string, string>;
  activities: Activity[]; competitions: Competition[];
  /* Settings and the records every KPI is worked out from */
  kpis: Kpi[]; rules: Rules; weights: Record<string, number>;
  classLogs: ClassLog[]; parentLogs: ParentLog[]; observations: Observation[]; feedbackEntries: FeedbackEntry[];
  staffAtt: Record<string, string>; syllabus: Record<string, { planned: number; covered: number }>; admTrend: Record<string, number[]>; tests: Test[];
  behaviour: Behaviour[]; audit: Audit[]; whatsapp: WaMsg[]; waOn: Record<string, boolean>;
  /* Student development: objectives taught per class, notes on children, today's lesson plans, weekly lesson plans, the stock room */
  taught: Record<string, string[]>; notes: Note[]; dayPlan: Record<string, DayEntry>; lessonPlans: LessonPlan[]; stock: StockItem[]; purchases: Purchase[];
};

/* ---------- Dates ---------- */
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
export const nice = (s: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", o);
export const rs = (n: number) => "Rs " + Math.round(n).toLocaleString("en-PK");
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
function schoolDays(n: number) {
  let d = iso(new Date());
  const out: string[] = [];
  while (out.length < n) {
    const w = new Date(d + "T12:00:00").getDay();
    if (w !== 0 && w !== 6) out.unshift(d);
    d = addDays(d, -1);
  }
  return out;
}

/* ---------- Seed ---------- */
function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const BOYS = ["Ahmed", "Hamza", "Ali", "Usman", "Bilal", "Saad", "Zain", "Hassan", "Rayyan", "Abdullah", "Musa", "Daniyal", "Ibrahim", "Taha", "Faris", "Arham", "Hadi", "Shahzaib", "Umar", "Yahya"];
const GIRLS = ["Ayesha", "Fatima", "Zainab", "Maryam", "Hira", "Aiza", "Eman", "Anaya", "Hoorain", "Mahnoor", "Inaya", "Alishba", "Zoya", "Amna", "Sana", "Haniya", "Laiba", "Minahil", "Areeba", "Rida"];
const LAST = ["Khan", "Ahmed", "Malik", "Butt", "Qureshi", "Siddiqui", "Sheikh", "Chaudhry", "Raza", "Mirza", "Hussain", "Baig", "Abbasi", "Javed", "Iqbal", "Rana", "Hashmi", "Naqvi", "Awan", "Farooq"];
const PARENT_M = ["Kamran", "Adeel", "Naveed", "Asif", "Imtiaz", "Faisal", "Shahid", "Rizwan", "Waqas", "Junaid"];
const PARENT_F = ["Sadia", "Rabia", "Nadia", "Uzma", "Saima", "Farah", "Shazia", "Asma", "Huma", "Samina"];

export const SUBJECTS = ["English", "Urdu", "Maths", "Science", "Social Studies"];
export const FEE: Record<Grade, number> = { M1: 9500, "4": 11000, "6": 12500, "8": 14000 };
export const MILESTONES: { area: string; items: string[] }[] = [
  { area: "Literacy", items: ["Recognises letters a to m", "Matches sounds s, a, t, p", "Tripod pencil grip", "Writes own name"] },
  { area: "Numeracy", items: ["Counts objects to 10", "Recognises numerals 1 to 10", "Writes numerals 1 to 5"] },
  { area: "Practical life", items: ["Pours without spilling", "Buttons and unbuttons"] },
  { area: "Social", items: ["Takes turns in a group", "Speaks in circle time"] },
];
export const PLAN_TEMPLATE: [string, number][] = [
  ["Arrival, settling and attendance", 15], ["Circle time", 20], ["Literacy and writing", 60], ["Numeracy", 30], ["Snack, hygiene and transition", 20],
  ["Art and craft", 25], ["Practical life, sensorial and music", 25], ["Outdoor and movement", 25], ["Story, recap and dismissal", 20],
];
export const THEMES = ["Transport", "Seasons", "My family", "Animals and their homes", "Fruits and vegetables"];

/* The demo people, used by the sign-in screen */
export const DEMO = { office: "s-office", principal: "s-pr-lhr", section: "s-sh-lhr", coordinator: "s-co-lhr", student: "st-lhr-6-a-1", teacher: "s-t-lhr-6a", montessori: "s-t-lhr-m1", accounts: "s-acc", inclusion: "s-inc", parent: "p-demo" };
const CAMPUS_TONE: Record<string, { weak: number; spread: "Low" | "High"; shift: number }> = { lhr: { weak: 0, spread: "Low", shift: 0 }, khi: { weak: 1, spread: "High", shift: -0.06 }, isb: { weak: 3, spread: "Low", shift: 0.05 } };

function seed(): Db {
  const d = seedRaw();
  seedDev(d);
  scan(d);
  return d;
}
function seedRaw(): Db {
  const r = rng(20261108);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const days = schoolDays(20);
  const today = days[days.length - 1];
  const campuses: Campus[] = [
    { id: "lhr", name: "Gulberg Campus", city: "Lahore", capacity: 120, principal: "s-pr-lhr" },
    { id: "khi", name: "DHA Campus", city: "Karachi", capacity: 110, principal: "s-pr-khi" },
    { id: "isb", name: "F-8 Campus", city: "Islamabad", capacity: 100, principal: "s-pr-isb" },
  ];
  const staff: Staff[] = [
    { id: "s-office", name: "Amna Rehman", role: "office", title: "Network director, head office", present: 20, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-acc", name: "Imran Shah", role: "accounts", title: "Accounts officer", present: 20, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-inc", name: "Dr Rabia Naqvi", role: "inclusion", title: "Inclusion and wellbeing lead", present: 19, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-pr-lhr", name: "Kashif Javed", role: "principal", title: "Principal", campusId: "lhr", present: 20, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-pr-khi", name: "Saima Hussain", role: "principal", title: "Principal", campusId: "khi", present: 19, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-pr-isb", name: "Tariq Mehmood", role: "principal", title: "Principal", campusId: "isb", present: 20, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-sh-lhr", name: "Samina Malik", role: "section", title: "Section head, Middle section", campusId: "lhr", grades: ["6", "8"], present: 20, lessonsDue: 0, lessonsDone: 0 },
    { id: "s-co-lhr", name: "Rizwana Kausar", role: "coordinator", title: "Academic coordinator", campusId: "lhr", present: 20, lessonsDue: 0, lessonsDone: 0 },
  ];
  const TEACHERS: Record<string, string[]> = {
    lhr: ["Hina Aslam", "Nabeel Akhtar", "Sadia Anwar", "Mehwish Tariq", "Faraz Ali"],
    khi: ["Rubina Shaikh", "Kamran Lodhi", "Sana Memon", "Adnan Siddiqui", "Nazia Pirzada"],
    isb: ["Bushra Kiani", "Waseem Abbasi", "Farzana Gul", "Hammad Raja", "Lubna Satti"],
  };
  const classes: Klass[] = [];
  const GRADES: [Grade, string, string][] = [["M1", "M1", "Maths"], ["4", "4-A", "Science"], ["6", "6-A", "Maths"], ["6", "6-B", "English"], ["8", "8-A", "Science"]];
  /* Approved seats per class. They add up to each campus's capacity: 330 seats in all. */
  const CAPS: Record<string, number[]> = { lhr: [18, 26, 26, 26, 24], khi: [16, 24, 24, 24, 22], isb: [15, 21, 22, 21, 21] };
  for (const c of campuses) GRADES.forEach(([g, n, subj], i) => {
    const tid = c.id === "lhr" && n === "6-A" ? "s-t-lhr-6a" : c.id === "lhr" && n === "M1" ? "s-t-lhr-m1" : `s-t-${c.id}-${i}`;
    const due = 10, done = c.id === "khi" && i === 4 ? 6 : c.id === "isb" && i === 1 ? 8 : 10 - (r() < 0.25 ? 1 : 0);
    staff.push({ id: tid, name: TEACHERS[c.id][i], role: g === "M1" ? "montessori" : "teacher", title: g === "M1" ? "Montessori teacher" : `Class teacher, ${subj}`, campusId: c.id, subject: g === "M1" ? undefined : subj, present: 20 - (r() < 0.3 ? 1 : 0) - (r() < 0.1 ? 1 : 0), lessonsDue: due, lessonsDone: done });
    classes.push({ id: `${c.id}-${n.toLowerCase()}`, campusId: c.id, name: g === "M1" ? "Montessori M1" : `Class ${n}`, grade: g, teacherId: tid, room: g === "M1" ? "Garden room" : `Room ${10 + i * 3}`, cap: CAPS[c.id][i], target: g === "M1" ? 14 : 5, admitted: 0 });
  });

  const students: Student[] = [];
  const parents: Parent[] = [];
  parents.push({ id: "p-demo", name: "Fatima Raza", phone: "0300 1234567", childIds: [] });
  const SIZE: Record<Grade, number> = { M1: 13, "4": 18, "6": 20, "8": 18 };
  for (const k of classes) {
    for (let i = 0; i < SIZE[k.grade]; i++) {
      let girl = r() < 0.5, first = girl ? pick(GIRLS) : pick(BOYS), last = pick(LAST), parentId: string;
      if (k.id === "lhr-6-a" && i === 0) { girl = true; first = "Ayesha"; last = "Raza"; parentId = "p-demo"; }
      else if (k.id === "lhr-m1" && i === 0) { girl = false; first = "Ibrahim"; last = "Raza"; parentId = "p-demo"; }
      else {
        parentId = `p-${parents.length}`;
        parents.push({ id: parentId, name: `${r() < 0.5 ? pick(PARENT_M) : pick(PARENT_F)} ${last}`, phone: `03${Math.floor(r() * 50 + 10)} ${Math.floor(1000000 + r() * 8999999)}`, childIds: [] });
      }
      const tone = CAMPUS_TONE[k.campusId];
      const ab = k.id === "lhr-6-a" && i === 0 ? 0.66 : Math.min(0.97, Math.max(0.3, 0.42 + r() * 0.5 + tone.shift));
      const id = `st-${k.id}-${i + 1}`;
      students.push({ id, name: `${first} ${last}`, girl, classId: k.id, campusId: k.campusId, parentId, roll: i + 1, ab, joined: `20${18 + Math.floor(r() * 7)}-0${1 + Math.floor(r() * 8)}-01` });
      parents.find((p) => p.id === parentId)!.childIds.push(id);
    }
  }

  /* The year's teaching contribution and the two student feedback rounds so far */
  for (const t of staff.filter((x) => x.role === "teacher" || x.role === "montessori")) {
    const g = CAMPUS_TONE[t.campusId!];
    t.extra = Math.round(4 + r() * 18); t.remedialPlanned = Math.round(4 + r() * 10); t.remedialDone = Math.max(0, t.remedialPlanned - Math.round(r() * 4 + (g.spread === "High" ? 2 : 0)));
    t.supported = Math.round(2 + r() * 9); t.activities = Math.round(1 + r() * 6);
    const base = 3.6 + g.shift * 6 + r() * 0.9;
    t.feedback = [{ q: "Q1", score: Math.round(Math.min(4.9, base) * 10) / 10, responses: 14 + Math.round(r() * 6) }, { q: "Q2", score: Math.round(Math.min(4.9, base + (r() - 0.4) * 0.6) * 10) / 10, responses: 15 + Math.round(r() * 5) }];
  }

  /* New admissions this session against each class's target */
  for (const k of classes) {
    const n = students.filter((s) => s.classId === k.id).length;
    k.admitted = k.grade === "M1" ? n : Math.max(0, Math.min(n, Math.round(k.target * (0.35 + r() * 0.75) + CAMPUS_TONE[k.campusId].shift * 10)));
  }

  /* Attendance: a string per child, one letter per school day, today last. The demo class is not marked yet today. */
  const att: Record<string, string> = {};
  for (const s of students) {
    let row = "";
    for (let d = 0; d < days.length; d++) {
      const x = r();
      row += x < 0.035 + (1 - s.ab) * 0.06 ? "A" : x < 0.08 + (1 - s.ab) * 0.05 ? "L" : "P";
    }
    att[s.id] = s.classId === "lhr-6-a" ? row.slice(0, -1) + "?" : row;
  }
  /* A few children with a run of recent absences, for the early-warning list */
  const runs = ["st-lhr-4-a-5", "st-khi-6-a-7", "st-isb-8-a-3", "st-khi-m1-4"];
  for (const id of runs) att[id] = att[id].slice(0, -4) + "PAAA";
  att["st-lhr-6-a-9"] = att["st-lhr-6-a-9"].slice(0, -4) + "AAA?";

  /* Assessments */
  const assessments: Assessment[] = [];
  const mathsTopics: Topic[] = [{ name: "Fractions", max: 15 }, { name: "Word problems", max: 15 }, { name: "Decimals", max: 10 }, { name: "Geometry", max: 10 }];
  const genMarks = (k: Klass, topics: Topic[], weak = -1) => {
    const m: Record<string, number[]> = {};
    for (const s of students.filter((x) => x.classId === k.id)) {
      m[s.id] = topics.map((t, ti) => {
        const base = s.ab * (ti === weak ? 0.7 : 1.02) + (r() - 0.5) * 0.25;
        return Math.max(0, Math.min(t.max, Math.round(t.max * base)));
      });
    }
    return m;
  };
  for (const k of classes.filter((c) => c.grade !== "M1")) {
    const tone = CAMPUS_TONE[k.campusId];
    if (k.grade === "6") {
      const marks = genMarks(k, mathsTopics, tone.weak);
      const demo = k.id === "lhr-6-a";
      if (demo) marks["st-lhr-6-a-1"] = [6, 7, 9, 9];
      assessments.push({ id: `as-${k.id}-maths`, classId: k.id, subject: "Maths", title: "Maths term test", date: addDays(today, -3), topics: mathsTopics, stage: demo ? "review" : "released", marks, reviews: [], spread: tone.spread });
    }
    const eng: Topic[] = [{ name: "Comprehension", max: 15 }, { name: "Grammar", max: 10 }, { name: "Writing", max: 15 }, { name: "Vocabulary", max: 10 }];
    assessments.push({ id: `as-${k.id}-eng`, classId: k.id, subject: "English", title: "English unit test", date: addDays(today, -16), topics: eng, stage: "released", marks: genMarks(k, eng, k.id === "lhr-6-a" ? 0 : -1), reviews: [], spread: tone.spread });
    const sci: Topic[] = [{ name: "Living things", max: 10 }, { name: "Matter", max: 10 }, { name: "Forces", max: 10 }];
    assessments.push({ id: `as-${k.id}-sci`, classId: k.id, subject: "Science", title: "Science quiz", date: addDays(today, -9), topics: sci, stage: "released", marks: genMarks(k, sci, 2), reviews: [], spread: tone.spread });
  }
  /* Answers the AI was not sure about, waiting for the teacher */
  const demoTest = assessments.find((a) => a.id === "as-lhr-6-a-maths")!;
  const REVIEW: [number, string, number, string, string, number, number, number, string][] = [
    [1, "Q3 (b)", 0, "3/4 + 1/8 = 4/12", "Common denominator 8; 6/8 + 1/8 = 7/8 (2 marks: method 1, answer 1)", 0, 2, 0.62, "Added tops and bottoms. No method mark found."],
    [4, "Q7", 1, "Ali has 24 sweets, gives 3/8 away. 24 / 8 = 3, 3 x 3 = 9 so he gave 9. He has 15.", "Find 3/8 of 24 = 9 (1); 24 - 9 = 15 (1); statement (1)", 3, 3, 0.71, "Handwriting unclear on the final line."],
    [7, "Q5 (a)", 0, "2/3 is bigger than 3/5 because 10/15 and 9/15", "Equivalent fractions shown (1); correct comparison (1)", 2, 2, 0.58, "Answer written in the margin."],
    [11, "Q9", 3, "angle = 180 - 65 - 70 = 45", "Angles in a triangle sum to 180 (1); 45 degrees (1)", 1, 2, 0.55, "Units missing. Scheme does not say if a mark is lost."],
    [13, "Q8 (c)", 1, "6 boxes x 12 = 72, half sold so 36", "72 (1); 36 left (1); method (1)", 2, 3, 0.66, "Two answers crossed out."],
    [15, "Q4", 2, "0.45 + 0.3 = 0.48", "Line up decimal points; 0.75 (1)", 0, 1, 0.69, "Possible place-value slip."],
    [17, "Q6 (b)", 0, "5/6 - 1/3 = 4/3", "1/3 = 2/6; 5/6 - 2/6 = 3/6 = 1/2 (2)", 0, 2, 0.6, "Subtracted across. Partial method unclear."],
    [19, "Q10", 3, "perimeter = 2 x (8 + 5) = 26 cm", "26 cm (1); working (1)", 2, 2, 0.64, "Diagram partly outside the scan."],
  ];
  demoTest.reviews = REVIEW.map(([n, q, topic, answer, scheme, ai, max, conf, why], i) => ({ id: `rv-${i}`, studentId: `st-lhr-6-a-${n}`, q, topic, answer, scheme, ai, max, conf, why }));

  /* Homework */
  const homework: Homework[] = [];
  for (const k of classes.filter((c) => c.grade !== "M1")) {
    const list: [string, string, number, number][] = [["Maths", "Fractions worksheet 4", -7, -3], ["English", "Write a letter to a friend", -5, -1], ["Science", "Label the parts of a plant", -3, 1], ["Urdu", "Read lesson 7 and answer 5 questions", -1, 2]];
    list.forEach(([subj, title, set, due], i) => {
      const subs: Homework["subs"] = {};
      for (const s of students.filter((x) => x.classId === k.id)) {
        const past = addDays(today, due) < today;
        const x = r();
        subs[s.id] = !past && x > s.ab ? "open" : x < s.ab * 0.92 ? "done" : x < s.ab + 0.24 ? "late" : "missing";
      }
      homework.push({ id: `hw-${k.id}-${i}`, classId: k.id, subject: subj, title, set: addDays(today, set), due: addDays(today, due), subs });
    });
  }
  for (const n of [6, 12]) for (const h of homework.filter((x) => x.classId === "lhr-6-a" && x.due < today)) h.subs[`st-lhr-6-a-${n}`] = "missing";
  /* Checking: most teachers have checked work that is past due. A few have not. */
  const SLOW = ["khi-8-a", "isb-4-a", "lhr-6-b", "khi-6-b"];
  for (const h of homework) h.checked = h.due < today && !(SLOW.includes(h.classId) && h.due >= addDays(today, -3)) && !(h.classId === "lhr-6-a" && h.due === addDays(today, -1));

  /* Today's lessons for the demo class */
  const lessons: Lesson[] = [
    { id: "ls-1", classId: "lhr-6-a", date: today, subject: "Maths", topic: "Adding fractions with unlike denominators", objectives: ["Find a common denominator", "Add two fractions and simplify the answer"], status: "planned", evidence: {} },
    { id: "ls-2", classId: "lhr-6-a", date: today, subject: "English", topic: "Reading for detail", objectives: ["Answer three comprehension questions using the text"], status: "planned", evidence: {} },
  ];

  /* Fees: three months of vouchers, due on the 10th */
  const vouchers: Voucher[] = [];
  const now = new Date(today + "T12:00:00");
  for (let m = 2; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 10);
    const month = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const due = iso(d);
    for (const s of students) {
      const k = classes.find((c) => c.id === s.classId)!;
      const amount = FEE[k.grade];
      const x = r();
      const late = s.campusId === "khi" ? 0.16 : 0.07;
      let paid = 0, paidOn: string | undefined, method: string | undefined;
      if (m === 2 ? x > 0.02 : m === 1 ? x > late : x < 0.35) { paid = amount; paidOn = addDays(due, -Math.floor(r() * 9)); method = pick(["Raast", "JazzCash", "Easypaisa", "Bank challan", "Bank challan"]); }
      vouchers.push({ id: `v-${s.id}-${m}`, studentId: s.id, month, amount, due, paid, paidOn, method, instalment: !paid && m === 1 && x < late * 0.3, reminders: !paid && m < 2 ? 1 : 0 });
    }
  }
  for (const v of vouchers.filter((x) => x.studentId.startsWith("st-lhr-6-a-1") || x.studentId === "st-lhr-m1-1")) {
    /* The demo family always has this month open, so paying a fee can be shown on any day */
    if (!v.id.endsWith("-0")) { v.paid = v.amount; v.paidOn = addDays(v.due, -2); v.method = "Raast"; v.instalment = false; }
    else { v.paid = 0; v.paidOn = undefined; v.method = undefined; v.due = v.due < today ? addDays(today, 4) : v.due; v.reminders = 0; }
  }

  /* Early-warning flags */
  const nm = (id: string) => students.find((s) => s.id === id)!.name;
  const flags: Flag[] = [];
  const F = (cat: FlagCat, campusId: string, title: string, evidence: string[], owner: string, due: number, status: FlagStatus, extra: Partial<Flag> = {}) =>
    flags.push({ id: `f-${flags.length + 1}`, cat, campusId, title, evidence, owner, due: addDays(today, due), status, verified: status !== "New", created: addDays(today, -Math.max(0, 2 - due)), log: [{ at: addDays(today, -2), by: "EduPulse", text: "Signal created from school records." }], ...extra });
  for (const id of runs) { const s = students.find((x) => x.id === id)!; F("Attendance", s.campusId, `${s.name} absent 3 days in a row`, ["Absent on the last three school days", "No reason recorded by the parent", `Attendance this month ${pct(att[id].split("").filter((c) => c === "P" || c === "L").length, att[id].length)}%`], staff.find((t) => t.id === classes.find((c) => c.id === s.classId)!.teacherId)!.name, 1, "New", { studentId: id, rule: `abs:${id}` }); }
  F("Academic", "lhr", `${nm("st-lhr-6-a-6")}: fractions below target in three checks`, ["Fractions worksheet 4: 3 of 10", "Class quiz: 2 of 8 on fractions", "Two missing homework tasks"], "Sadia Anwar", 2, "In review", { studentId: "st-lhr-6-a-6" });
  F("Academic", "lhr", `${nm("st-lhr-6-a-6")}: fractions below target in three checks`, ["Fractions worksheet 4: 3 of 10", "Class quiz: 2 of 8 on fractions", "Two missing homework tasks"], "Sadia Anwar", 2, "In review", { studentId: "st-lhr-6-a-6" });
  /* The homework rule: two or more missed in a row goes to the principal, who decides what happens next */
  for (const s of students) {
    const past = homework.filter((h) => h.classId === s.classId && h.due < today).sort((a, b) => a.due.localeCompare(b.due));
    let run = 0;
    for (let i = past.length - 1; i >= 0 && past[i].subs[s.id] === "missing"; i--) run++;
    if (run < 2) continue;
    const pr = staff.find((t) => t.id === campuses.find((c) => c.id === s.campusId)!.principal)!;
    F("Homework", s.campusId, `${s.name}: ${run} homework tasks missed in a row`, past.slice(-run).map((h) => `${h.subject}: ${h.title} not submitted (due ${nice(h.due)})`), pr.name, 1, "New", { studentId: s.id, action: "Principal to decide: talk to the teacher, call the parents, or arrange counselling" });
  }
  F("Academic", "khi", "Class 6-A: word problems weak across the class", ["Maths term test: class average 46% on word problems", "Marking spread high between two markers"], "Saima Hussain", 5, "Action planned");
  F("Fees", "khi", "14 vouchers overdue more than 30 days", ["October vouchers unpaid after the grace period", "Reminders sent once"], "Imran Shah", 2, "In review");
  F("Fees", "lhr", "5 vouchers overdue after reminder", ["October vouchers unpaid", "One instalment request waiting for approval"], "Imran Shah", 3, "New");
  F("Wellbeing", "isb", `${nm("st-isb-6-b-4")}: withdrawn in group work, three notes`, ["Teacher note: did not join group task (3 times in 2 weeks)", "Parent mentioned a change at home"], "Dr Rabia Naqvi", 2, "In review", { studentId: "st-isb-6-b-4" });
  F("Wellbeing", "lhr", `${nm("st-lhr-4-a-11")}: upset at drop-off on four mornings`, ["Arrival notes on four mornings this month", "No academic change"], "Dr Rabia Naqvi", 4, "New", { studentId: "st-lhr-4-a-11" });
  F("Parent service", "khi", "Bus timing complaint open for 6 days", ["Service target is 3 days", "Two follow-up calls from the parent"], "Saima Hussain", -1, "In review");
  F("Teacher operations", "khi", "Class 8-A: 4 lesson records pending", ["Lesson records missing for 4 of the last 10 days", "Syllabus coverage 62% against 70% planned"], "Saima Hussain", 1, "New", { staffId: "s-t-khi-4" });
  F("Teacher operations", "isb", "Class 4-A: 2 lesson records pending", ["Two days without a lesson record"], "Tariq Mehmood", 2, "New", { staffId: "s-t-isb-1" });
  F("Academic", "isb", "Class 6-B: geometry below target", ["Maths term test: 52% on geometry", "Above target in the other three topics"], "Tariq Mehmood", 6, "Action planned");
  F("Academic", "lhr", `${nm("st-lhr-8-a-2")}: science results falling for two terms`, ["Term 1: 71%. Term 2: 58%. Quiz: 50%"], "Faraz Ali", -2, "Resolved", { studentId: "st-lhr-8-a-2" });
  flags.find((f) => f.status === "Resolved")!.log.push({ at: addDays(today, -1), by: "Faraz Ali", text: "Support plan started. Reviewed with parents." });

  /* Individual learning support plans */
  const plans: Plan[] = [
    { id: "pl-1", studentId: "st-lhr-4-a-3", area: "Maths", gap: "Difficulty recalling multiplication facts", baseline: "Recalls 2 of 10 selected facts", target: "Recall 8 of 10 facts and explain multiplication as equal groups", strategies: "Visual arrays, counters, flashcards, short practice and real-life examples", schedule: "10 minutes of targeted practice on school days", owner: "Nabeel Akhtar", start: addDays(today, -21), review: addDays(today, 7), status: "Active", restricted: false, sessions: [{ date: addDays(today, -14), note: "Arrays with counters. Engaged.", score: "4 of 10" }, { date: addDays(today, -7), note: "Flashcards, 3 and 4 times tables.", score: "6 of 10" }] },
    { id: "pl-2", studentId: "st-lhr-6-a-6", area: "Maths", gap: "Adding and subtracting fractions", baseline: "2 of 8 correct on the fractions quiz", target: "6 of 8 correct, with the method shown", strategies: "Fraction strips, worked examples, one new step at a time", schedule: "15 minutes, three times a week", owner: "Sadia Anwar", start: addDays(today, -10), review: addDays(today, 18), status: "Active", restricted: false, sessions: [{ date: addDays(today, -5), note: "Fraction strips. Could find equal parts.", score: "3 of 8" }] },
    { id: "pl-3", studentId: "st-isb-6-b-4", area: "Wellbeing", gap: "Finds group work hard; withdraws", baseline: "Joins 1 of 5 group tasks", target: "Joins 4 of 5 with a set role", strategies: "Small groups of three, a named role, a quiet check-in before the task", schedule: "Every group task; weekly check-in", owner: "Dr Rabia Naqvi", start: addDays(today, -8), review: addDays(today, 6), status: "Active", restricted: true, sessions: [{ date: addDays(today, -3), note: "Took the timekeeper role. Stayed for the whole task.", score: "2 of 5" }] },
    { id: "pl-4", studentId: "st-khi-4-a-8", area: "English", gap: "Reading fluency below class level", baseline: "45 words a minute", target: "70 words a minute with expression", strategies: "Paired reading, audio-supported books, phonics games", schedule: "10 minutes daily", owner: "Kamran Lodhi", start: addDays(today, -40), review: addDays(today, -1), status: "Review due", restricted: false, sessions: [{ date: addDays(today, -20), note: "Paired reading.", score: "52 wpm" }, { date: addDays(today, -6), note: "Audio books helping.", score: "61 wpm" }] },
    { id: "pl-5", studentId: "st-isb-8-a-6", area: "Attention", gap: "Loses track in long tasks", baseline: "Completes 1 of 4 multi-step tasks", target: "Completes 3 of 4 with a checklist", strategies: "Short task segments, a visual checklist, a movement break", schedule: "Science and Maths lessons", owner: "Lubna Satti", start: addDays(today, -60), review: addDays(today, -12), status: "Closed", restricted: true, sessions: [{ date: addDays(today, -30), note: "Checklist works well.", score: "3 of 4" }] },
  ];

  /* Parent requests and supply requests */
  const requests: Request[] = [
    { id: "rq-1", kind: "Complaint", campusId: "khi", from: "Parent of " + nm("st-khi-6-a-3"), studentId: "st-khi-6-a-3", subject: "Bus arrives 25 minutes late", text: "The route 4 bus has been late every morning this week.", owner: "Saima Hussain", due: addDays(today, -1), status: "In progress", replies: [] },
    { id: "rq-2", kind: "Request", campusId: "lhr", from: "Parent of " + nm("st-lhr-4-a-7"), studentId: "st-lhr-4-a-7", subject: "Fee instalment for October", text: "Can we pay October in two parts?", owner: "Imran Shah", due: addDays(today, 2), status: "Open", replies: [] },
    { id: "rq-3", kind: "Request", campusId: "lhr", from: "Parent of " + nm("st-lhr-8-a-4"), studentId: "st-lhr-8-a-4", subject: "Copy of the term report", text: "We lost the printed report. Can you send it again?", owner: "Kashif Javed", due: addDays(today, 1), status: "Open", replies: [] },
    { id: "rq-4", kind: "Complaint", campusId: "isb", from: "Parent of " + nm("st-isb-4-a-2"), studentId: "st-isb-4-a-2", subject: "Homework load on Fridays", text: "Four subjects gave homework on the same Friday.", owner: "Tariq Mehmood", due: addDays(today, 3), status: "Open", replies: [] },
    { id: "rq-5", kind: "Request", campusId: "khi", from: "Parent of " + nm("st-khi-8-a-1"), studentId: "st-khi-8-a-1", subject: "Meeting with the class teacher", text: "Would like to discuss science results.", owner: "Saima Hussain", due: addDays(today, -3), status: "Resolved", replies: [{ by: "Saima Hussain", text: "Booked for Tuesday at 1 pm.", at: addDays(today, -4) }] },
    { id: "rq-7", kind: "Request", campusId: "lhr", from: "Parent of " + nm("st-lhr-6-a-6"), studentId: "st-lhr-6-a-6", subject: "Extra fractions practice at home", text: "Can you suggest a few worksheets we can do at home this week?", owner: "Sadia Anwar", due: addDays(today, 2), status: "Open", replies: [], topic: "learning" },
    { id: "rq-6", kind: "Supply", campusId: "lhr", from: "Hina Aslam", subject: "Playdough and tracing sheets", text: "For the Transport theme: 6 tubs of playdough, 40 tracing sheets (letters m to s).", owner: "Kashif Javed", due: addDays(today, 2), status: "Open", replies: [] },
  ];

  for (const q of requests) q.opened = addDays(q.due, -3);
  for (const q of requests) q.trail = [{ at: q.opened!, text: `Sent by ${q.from}. Went to ${q.owner}.` }, ...q.replies.map((x) => ({ at: x.at, text: `${x.by} replied. The parent was told in the app.` }))];
  requests[4].resolvedOn = addDays(today, -4); requests[4].rating = 5;
  /* This month's closed parent queries, for the service numbers: how fast, and how happy the parent was */
  const TOPICS = ["Transport timing", "Uniform supply", "Report card copy", "Fee receipt", "Class change request", "Homework clarification", "Canteen food", "Bullying concern", "Sports day timing", "Lost book"];
  for (const c of campuses) for (let i = 0; i < (c.id === "khi" ? 14 : 11); i++) {
    const k = classes.filter((x) => x.campusId === c.id)[i % 5];
    const sid = `st-${k.id}-${(i % 9) + 2}`;
    let opened = addDays(today, -2 - Math.floor(r() * 18));
    const took = Math.max(0, Math.round((c.id === "khi" ? 3.4 : c.id === "isb" ? 1.6 : 2.1) + (r() - 0.5) * 3));
    const done = r() > (c.id === "khi" ? 0.3 : 0.12);
    if (!done && !(c.id === "khi" && i < 3)) opened = addDays(today, -Math.floor(r() * 3));
    const owner = r() < 0.6 ? staff.find((t) => t.id === k.teacherId)!.name : staff.find((t) => t.id === c.principal)!.name;
    requests.push({
      id: `rq-h${c.id}${i}`, kind: r() < 0.3 ? "Complaint" : "Request", campusId: c.id, from: "Parent of " + nm(sid), studentId: sid, subject: pick(TOPICS), text: "Raised through the parent app.",
      owner, due: addDays(opened, 3), status: done ? "Resolved" : "In progress", replies: done ? [{ by: owner, text: "Sorted. Thank you for letting us know.", at: addDays(opened, took) }] : [],
      opened, resolvedOn: done ? addDays(opened, took) : undefined, rating: done ? Math.max(2, Math.min(5, Math.round((c.id === "khi" ? 3.4 : 4.3) + (r() - 0.5) * 2))) : undefined,
      trail: [{ at: opened, text: `Sent by the parent. Went to ${owner}.` }, ...(done ? [{ at: addDays(opened, took), text: `${owner} replied and closed it. The parent was told.` }] : [])],
    });
  }

  /* Messages between the demo parent and teachers */
  const threads: Thread[] = [
    { id: "th-1", parentId: "p-demo", staffId: "s-t-lhr-6a", studentId: "st-lhr-6-a-1", msgs: [{ from: "staff", text: "Ayesha did well in geometry this week. Fractions need a little more practice at home.", at: addDays(today, -2) }, { from: "parent", text: "Thank you. We will practise 10 minutes each evening.", at: addDays(today, -2) }] },
    { id: "th-2", parentId: "p-demo", staffId: "s-t-lhr-m1", studentId: "st-lhr-m1-1", msgs: [{ from: "staff", text: "Ibrahim wrote his name on his own today!", at: addDays(today, -1) }] },
    { id: "th-3", parentId: parents.find((p) => p.childIds.includes("st-lhr-6-a-6"))!.id, staffId: "s-t-lhr-6a", studentId: "st-lhr-6-a-6", msgs: [{ from: "parent", text: "Is there anything we can do at home for fractions?", at: addDays(today, -1) }] },
  ];

  /* Montessori observations */
  const obs: Db["obs"] = {};
  for (const s of students.filter((x) => x.classId.endsWith("m1"))) {
    obs[s.id] = {};
    for (const g of MILESTONES) for (const m of g.items) {
      const x = r();
      obs[s.id][m] = x < 0.12 ? "Not assessed" : x < s.ab * 0.85 ? "Achieved" : x < s.ab + 0.1 ? "Emerging" : "Not yet";
    }
  }
  obs["st-lhr-m1-1"]["Writes own name"] = "Achieved";
  const planner: PlanItem[] = PLAN_TEMPLATE.map(([name, est], i) => ({ id: `pi-${i}`, name, est, status: "todo" }));
  const plannerHistory = days.slice(-6, -1).map((date, i) => ({ date, deferred: i % 2 === 0 ? ["Practical life, sensorial and music"] : i === 1 ? ["Art and craft", "Practical life, sensorial and music"] : ["Outdoor and movement"] }));

  /* Class activities, events and competitions for the parent portal */
  const activities: Activity[] = [];
  const ACT: [number, Activity["kind"], string, string][] = [
    [0, "Class activity", "Fraction pizza in Maths", "Children cut paper pizzas into halves, quarters and eighths, then added slices together."],
    [-1, "Project", "Model of the water cycle", "Groups built a water cycle in a jar. Each group explained one stage to the class."],
    [-2, "Achievement", "Spelling bee: class round winners", "Three children go through to the campus round next Thursday."],
    [-3, "Class activity", "Reading circle: The Little Prince", "Read chapter 3 aloud and talked about friendship."],
    [-5, "Competition", "Inter-house science quiz", "6-A came second of four houses."],
    [5, "Event", "Sports day", "Races, relays and a tug of war. Parents are welcome from 9 am."],
    [9, "Event", "Science fair", "Projects on show in the main hall, 10 am to 1 pm."],
  ];
  for (const k of classes.filter((x) => x.grade !== "M1")) ACT.forEach(([off, kind, title, text], i) => {
    const kids = students.filter((x) => x.classId === k.id);
    activities.push({ id: `ac-${k.id}-${i}`, classId: k.id, date: addDays(today, off), kind, title, text, by: staff.find((t) => t.id === k.teacherId)!.name, studentIds: kind === "Achievement" ? [kids[0].id, kids[3].id, kids[7].id] : undefined });
  });
  activities.push({ id: "ac-m1-0", classId: "lhr-m1", date: today, kind: "Class activity", title: "Transport week: build a bus", text: "Made a bus from boxes and counted the wheels together.", by: "Hina Aslam" });
  const competitions: Competition[] = [
    { id: "cp-1", name: "International Kangaroo Mathematics Contest", org: "Kangourou sans Frontieres", country: "International (90+ countries)", recognition: "One of the largest maths contests in the world", ages: "8 to 16", grades: ["4", "6", "8"], deadline: addDays(today, 18), fee: "Rs 2,500", url: "https://www.aksf.org", prep: "Past papers every Friday in the maths period. 45 minutes, 24 to 30 multiple-choice questions.", sharedBy: "Sadia Anwar", interested: [], results: [] },
    { id: "cp-2", name: "Spell Bee International", org: "Spell Bee International", country: "Pakistan and international", recognition: "National rounds, then an international final", ages: "6 to 14", grades: ["4", "6", "8"], deadline: addDays(today, 10), fee: "Rs 1,800", url: "https://spellbee.org", prep: "Weekly word lists in the app. Class round, then campus round.", sharedBy: "Mehwish Tariq", interested: ["st-lhr-6-a-4"], results: [{ studentId: "st-lhr-6-a-1", result: "Class round winner" }] },
    { id: "cp-3", name: "NASA Space Apps (junior track)", org: "NASA and local partners", country: "International", recognition: "Global hackathon with a school track", ages: "12 to 16", grades: ["8"], deadline: addDays(today, 25), fee: "Free", url: "https://www.spaceappschallenge.org", prep: "Teams of three. One project idea and a short video.", sharedBy: "Faraz Ali", interested: [], results: [] },
    { id: "cp-4", name: "Asia Pacific Young Writers Award", org: "Young Writers Network", country: "Asia Pacific", recognition: "Regional award, published anthology", ages: "9 to 15", grades: ["6", "8"], deadline: addDays(today, 32), fee: "Free", url: "https://example.org/young-writers", prep: "A 500-word story on the theme Home. Draft in class, final at home.", sharedBy: "Mehwish Tariq", interested: [], results: [] },
    { id: "cp-5", name: "National Science Olympiad", org: "Pakistan Science Foundation", country: "Pakistan", recognition: "National; top scorers go to the international olympiad camp", ages: "10 to 16", grades: ["6", "8"], deadline: addDays(today, 14), fee: "Rs 1,000", url: "https://www.psf.gov.pk", prep: "Science past papers and two practical sessions in the lab.", sharedBy: "Nabeel Akhtar", interested: ["st-lhr-6-a-2", "st-lhr-8-a-5"], results: [] },
  ];

  /* Teacher attendance, one letter per school day like the children's: P present, L late, A absent, V on leave */
  const staffAtt: Record<string, string> = {};
  for (const t of staff) {
    let row = "";
    for (let i = 0; i < days.length; i++) { const x = r(); row += x < 0.025 ? "A" : x < 0.07 ? "L" : "P"; }
    staffAtt[t.id] = row.slice(0, -1) + (t.role === "teacher" || t.role === "montessori" ? (r() < 0.25 ? "?" : "P") : "P");
    t.present = row.split("").filter((c) => c !== "A").length;
  }
  staffAtt["s-t-lhr-1"] = staffAtt["s-t-lhr-1"].slice(0, -1) + "V";
  staffAtt["s-t-khi-2"] = staffAtt["s-t-khi-2"].slice(0, -1) + "V";
  staffAtt["s-t-lhr-6a"] = staffAtt["s-t-lhr-6a"].slice(0, -1) + "?";
  staffAtt["s-t-lhr-3"] = staffAtt["s-t-lhr-3"].slice(0, -1) + "?";

  /* Extra and remedial classes, logged by teachers and verified by the principal or coordinator */
  const classLogs: ClassLog[] = [];
  const TOPICS2 = ["Fractions catch-up", "Reading fluency", "Exam practice", "Word problems", "Grammar revision", "Science practicals"];
  for (const t of staff.filter((x) => x.role === "teacher")) {
    const k = classes.find((c) => c.teacherId === t.id)!;
    for (let i = 0; i < (t.extra ?? 0); i++) classLogs.push({ id: `cl-x-${t.id}-${i}`, staffId: t.id, kind: "Extra class", classId: k.id, date: addDays(today, -7 - i * 6), minutes: 40, students: 8 + Math.floor(r() * 12), topic: pick(TOPICS2), verified: true, by: "Principal" });
    for (let i = 0; i < (t.remedialDone ?? 0); i++) classLogs.push({ id: `cl-r-${t.id}-${i}`, staffId: t.id, kind: "Remedial class", classId: k.id, date: addDays(today, -5 - i * 7), minutes: 30, students: 3 + Math.floor(r() * 4), topic: pick(TOPICS2), verified: true, by: "Principal" });
  }
  classLogs.unshift(
    { id: "cl-new-1", staffId: "s-t-lhr-6a", kind: "Remedial class", classId: "lhr-6-a", date: addDays(today, -1), minutes: 30, students: 4, topic: "Fractions catch-up", verified: false },
    { id: "cl-new-2", staffId: "s-t-lhr-3", kind: "Extra class", classId: "lhr-6-b", date: addDays(today, -2), minutes: 45, students: 15, topic: "Exam practice", verified: false },
  );

  /* Parent meetings and school visits this month, as a log rather than a typed-in total */
  const parentLogs: ParentLog[] = [];
  const PURPOSE = ["Fee query", "Admission enquiry", "Met the class teacher", "Collected report card", "Uniform shop", "Transport question"];
  for (const [cid, n, v] of [["lhr", 42, 64], ["khi", 27, 51], ["isb", 35, 47]] as [string, number, number][]) {
    const ts = staff.filter((t) => t.campusId === cid && (t.role === "teacher" || t.role === "montessori"));
    for (let i = 0; i < n; i++) { const t = ts[i % ts.length]; parentLogs.push({ id: `pl-m-${cid}-${i}`, campusId: cid, kind: "Parent-teacher meeting", date: addDays(today, -Math.floor(r() * 12)), staffId: t.id, who: `${pick(PARENT_F)} ${pick(LAST)}`, note: "Discussed progress and the next steps." }); }
    for (let i = 0; i < v; i++) parentLogs.push({ id: `pl-v-${cid}-${i}`, campusId: cid, kind: "School visit", date: addDays(today, -Math.floor(r() * 12)), who: `${pick(PARENT_M)} ${pick(LAST)}`, note: pick(PURPOSE) });
  }

  /* Classroom observations by principals: management, engagement and conduct, each out of 5 */
  const observations: Observation[] = [];
  for (const t of staff.filter((x) => x.role === "teacher" || x.role === "montessori")) {
    const g = CAMPUS_TONE[t.campusId!].shift * 8;
    for (let i = 0; i < 2; i++) {
      const sc = () => Math.max(2, Math.min(5, Math.round(3.6 + g + (r() - 0.4) * 1.6)));
      observations.push({ id: `ob-${t.id}-${i}`, staffId: t.id, by: staff.find((x) => x.id === campuses.find((c) => c.id === t.campusId)!.principal)!.name, date: addDays(today, -12 - i * 25), management: sc(), engagement: sc(), conduct: Math.min(5, sc() + 1), note: i ? "Clear routines. Quiet pupils not always drawn in." : "Good pace, well-planned questions." });
    }
  }

  /* Syllabus: topics planned to date against topics taught */
  const syllabus: Db["syllabus"] = {};
  for (const t of staff.filter((x) => x.role === "teacher")) syllabus[t.id] = { planned: 18, covered: t.id === "s-t-khi-4" ? 12 : 14 + Math.floor(r() * 5) };

  /* New admissions per month for the last 12 months */
  const admTrend: Db["admTrend"] = {};
  for (const c of campuses) admTrend[c.id] = [3, 4, 2, 1, 2, 9, 14, 6, 3, 2, 4, 3].map((n) => Math.max(0, Math.round(n * (1 + CAMPUS_TONE[c.id].shift * 3) + (r() - 0.5) * 3)));

  const tests: Test[] = [];
  for (const k of classes.filter((x) => x.grade !== "M1")) tests.push(
    { id: `ts-${k.id}-1`, classId: k.id, subject: "Urdu", title: "Urdu monthly test", date: addDays(today, 4) },
    { id: `ts-${k.id}-2`, classId: k.id, subject: "Science", title: "Science unit test: plants", date: addDays(today, 9) },
  );

  /* Behaviour: praise and concerns teachers record, so "classroom discipline" has evidence */
  const behaviour: Behaviour[] = [];
  const GOOD = ["Helped a classmate", "Led the group well", "Excellent effort", "Kind to a younger child"];
  const BAD = ["Disrupted the lesson", "Late to class", "Uniform not correct", "Unkind words to a classmate", "Phone out in class"];
  for (const k of classes.filter((x) => x.grade !== "M1")) {
    const kids = students.filter((x) => x.classId === k.id);
    for (let i = 0; i < 6; i++) {
      const pos = r() < 0.55;
      behaviour.push({ id: `bh-${k.id}-${i}`, studentId: kids[Math.floor(r() * kids.length)].id, staffId: k.teacherId, date: addDays(today, -Math.floor(r() * 18)), kind: pos ? "Positive" : "Concern", category: pos ? pick(GOOD) : pick(BAD), note: "" });
    }
  }
  for (const n of [0, 3, 7]) behaviour.push({ id: `bh-rep-${n}`, studentId: "st-khi-6-a-5", staffId: "s-t-khi-2", date: addDays(today, -n), kind: "Concern", category: "Disrupted the lesson", note: "Talking over the teacher during group work." });
  behaviour.push({ id: "bh-ay", studentId: "st-lhr-6-a-1", staffId: "s-t-lhr-6a", date: addDays(today, -2), kind: "Positive", category: "Helped a classmate", note: "Explained equivalent fractions to her group." });
  const audit: Audit[] = [
    { id: "au-1", at: addDays(today, -6), by: "Amna Rehman", role: "Head office", action: "Changed a KPI target", detail: "Parent satisfaction target: 4.2 to 4.5" },
    { id: "au-2", at: addDays(today, -3), by: "Kashif Javed", role: "Principal", action: "Approved leave", detail: "Nabeel Akhtar, " + nice(today) },
    { id: "au-3", at: addDays(today, -2), by: "Saima Hussain", role: "Principal", action: "Approved leave", detail: "Sana Memon, " + nice(today) },
  ];

  const meetings: Meeting[] = [{ id: "mt-1", parentId: parents[5].id, staffId: "s-t-lhr-6a", slot: `${addDays(today, 2)} 13:00`, status: "Booked" }];
  const notices: Notice[] = [
    { id: "n-1", parentId: "p-demo", text: "October fees received for Ayesha and Ibrahim. Thank you.", at: addDays(today, -6), kind: "Fees" },
    { id: "n-2", parentId: "p-demo", text: "Parent-teacher meetings open next week. Book a slot in the app.", at: addDays(today, -1), kind: "School" },
  ];

  return {
    ptm: { lhr: 42, khi: 27, isb: 35 }, visits: { lhr: 64, khi: 51, isb: 47 }, nudges: [],
    leaves: [
      { id: "lv-1", staffId: "s-t-lhr-1", date: today, reason: "Unwell", status: "Approved" },
      { id: "lv-2", staffId: "s-t-khi-2", date: today, reason: "Family wedding", status: "Approved" },
      { id: "lv-3", staffId: "s-t-lhr-4", date: addDays(today, 3), reason: "Training workshop", status: "Requested" },
    ],
    cover: {}, activities, competitions,
    kpis: KPIS.map((k) => ({ ...k })), rules: { ...RULES }, weights: { ...WEIGHTS },
    classLogs, parentLogs, observations, feedbackEntries: [], staffAtt, syllabus, admTrend, tests,
    behaviour, audit, whatsapp: [], waOn: { Attendance: true, Homework: true, Results: true, Fees: true, "Daily report": false, School: true, Activity: false },
    v: VERSION, today, days, campuses, classes, staff, students, parents, att, assessments, homework, lessons, reports: [],
    flags, plans, vouchers, requests, threads, obs, planner, plannerHistory, week: { theme: THEMES[0], sent: false }, meetings, notices,
    taught: {}, notes: [], dayPlan: {}, lessonPlans: [], stock: [], purchases: [],
  };
}

/* ---------- Store ---------- */
const KEY = "ep.db";
const VERSION = 10;
const listeners = new Set<() => void>();
let cache: Db | null = null;
const EMPTY = { v: 0 } as Db;

function load(): Db {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? (JSON.parse(raw) as Db) : null;
    if (d && d.v === VERSION && d.today === schoolDays(1)[0]) return (cache = d);
  } catch {}
  cache = seed();
  save();
  return cache;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {} }
export function mutate(fn: (d: Db) => void) {
  const d = structuredClone(load());
  const seen = new Set(d.notices.map((n) => n.id));
  fn(d);
  scan(d);
  sendWhatsApp(d, seen);
  cache = d;
  save();
  listeners.forEach((l) => l());
}
export function resetDemo() { cache = seed(); save(); listeners.forEach((l) => l()); }
const sub = (l: () => void) => {
  listeners.add(l);
  const s = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener("storage", s);
  return () => { listeners.delete(l); window.removeEventListener("storage", s); };
};
export const useDb = () => useSyncExternalStore(sub, load, () => EMPTY);
export const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- Session ---------- */
const SKEY = "ep.session";
export type Session = { role: Role; id: string } | null;
const sl = new Set<() => void>();
let sc: Session | undefined;
const sget = (): Session => { if (sc !== undefined) return sc; try { sc = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch { sc = null; } return sc ?? null; };
export function setSession(s: Session) { sc = s; try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch {} sl.forEach((l) => l()); }
export const useSession = () => useSyncExternalStore((l) => { sl.add(l); return () => sl.delete(l); }, sget, () => undefined as unknown as Session);

/* ---------- Reading helpers ---------- */
export const klass = (d: Db, id: string) => d.classes.find((c) => c.id === id)!;
export const campus = (d: Db, id: string) => d.campuses.find((c) => c.id === id)!;
export const student = (d: Db, id: string) => d.students.find((s) => s.id === id);
export const staffOf = (d: Db, id: string) => d.staff.find((s) => s.id === id)!;
export const parentOf = (d: Db, s: Student) => d.parents.find((p) => p.id === s.parentId)!;
export const todayMark = (d: Db, id: string) => (d.att[id] ?? "").slice(-1) as Mark;
export function attRate(d: Db, ids: string[], onlyToday = false) {
  let on = 0, all = 0;
  for (const id of ids) for (const c of onlyToday ? todayMark(d, id) : d.att[id] ?? "") { if (c === "?") continue; all++; if (c !== "A") on++; }
  return pct(on, all);
}
export const streak = (row: string) => { let n = 0; for (let i = row.length - 1; i >= 0; i--) { if (row[i] === "?") continue; if (row[i] !== "A") break; n++; } return n; };
export const total = (a: Assessment, sid: string) => (a.marks[sid] ?? []).reduce((x, y) => x + y, 0);
export const maxOf = (a: Assessment) => a.topics.reduce((x, t) => x + t.max, 0);
export function classAvg(a: Assessment) {
  const ids = Object.keys(a.marks);
  return ids.length ? Math.round(ids.reduce((s, id) => s + total(a, id), 0) / ids.length / maxOf(a) * 100) : 0;
}
export function topicAvg(a: Assessment, ti: number) {
  const ids = Object.keys(a.marks);
  return ids.length ? Math.round(ids.reduce((s, id) => s + a.marks[id][ti], 0) / ids.length / a.topics[ti].max * 100) : 0;
}
export const status = (v: Voucher, today: string) => (v.paid >= v.amount ? "Paid" : v.instalment ? "Instalment" : today > addDays(v.due, 5) ? "Overdue" : "Due");
export const daysLate = (v: Voucher, today: string) => Math.max(0, Math.round((new Date(today).getTime() - new Date(v.due).getTime()) / 864e5));
export const level = (p: number) => (p >= 75 ? "Strong" : p >= 55 ? "On track" : "Needs practice");
export const openFlags = (d: Db) => d.flags.filter((f) => f.status !== "Resolved" && f.status !== "Dismissed");

/** A simple, readable daily report: built from today's records when the teacher has sent one, otherwise from the last school day. */
export function reportFor(d: Db, sid: string): Report & { sent: boolean } {
  const sent = d.reports.find((x) => x.studentId === sid && x.date === d.today);
  if (sent) return { ...sent, sent: true };
  const s = student(d, sid)!;
  const r = rng(sid.length * 97 + sid.charCodeAt(sid.length - 1) * 13);
  const date = d.days[d.days.length - 2];
  const o = Math.round((s.ab * 0.8 + r() * 0.2) * 100);
  return {
    studentId: sid, date, sent: false, present: (d.att[sid] ?? "P").slice(-2, -1) as Mark, objectives: o, tasks: `${o > 70 ? 3 : 2} of 3`,
    participation: o > 75 ? "Good participation in Maths" : "Took part when asked",
    note: s.classId.endsWith("m1") ? "Enjoyed circle time and traced the letter m." : o > 75 ? "Answered two questions in front of the class." : "Needed support with English comprehension; concentration dropped near the end of the lesson.",
    home: s.classId.endsWith("m1") ? "Find three things at home that start with the m sound." : "Read a short story together for 10 minutes and talk about three questions.",
  };
}

/* ---------- Actions ---------- */
const log = (f: Flag, by: string, text: string, today: string) => f.log.push({ at: today, by, text });

export function markAttendance(classId: string, marks: Record<string, Mark>, by: string) {
  mutate((d) => {
    const k = klass(d, classId);
    for (const [id, m] of Object.entries(marks)) {
      d.att[id] = d.att[id].slice(0, -1) + m;
      const s = student(d, id)!;
      if (m === "A") d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${s.name.split(" ")[0]} was marked absent today. Reply with a reason if you have one.`, at: d.today, kind: "Attendance" });
      if (m === "L") d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${s.name.split(" ")[0]} arrived late today.`, at: d.today, kind: "Attendance" });
    }
  });
}
export function recordLesson(id: string, evidence: Lesson["evidence"]) {
  mutate((d) => { const l = d.lessons.find((x) => x.id === id)!; const first = l.status !== "taught"; l.evidence = evidence; l.status = "taught"; const t = staffOf(d, klass(d, l.classId).teacherId); t.lessonsDone = Math.min(t.lessonsDue, t.lessonsDone + 1); if (first && d.syllabus[t.id]) d.syllabus[t.id].covered++; });
}
export function sendReports(classId: string, notes: Record<string, string>) {
  mutate((d) => {
    const ls = d.lessons.filter((l) => l.classId === classId && l.date === d.today && l.status === "taught");
    for (const s of d.students.filter((x) => x.classId === classId)) {
      const ev = ls.map((l) => l.evidence[s.id]).filter(Boolean);
      const got = ev.reduce((n, e) => n + (e === "yes" ? 1 : e === "partly" ? 0.5 : 0), 0);
      const objectives = ev.length ? Math.round((got / ev.length) * 100) : 0;
      const hw = d.homework.filter((h) => h.classId === classId && h.due <= d.today);
      const done = hw.filter((h) => h.subs[s.id] === "done" || h.subs[s.id] === "late").length;
      const weak = ls.find((l) => l.evidence[s.id] && l.evidence[s.id] !== "yes");
      d.reports = d.reports.filter((x) => !(x.studentId === s.id && x.date === d.today));
      d.reports.push({
        studentId: s.id, date: d.today, present: todayMark(d, s.id), objectives, tasks: `${done} of ${hw.length}`,
        participation: objectives >= 75 ? `Good participation in ${ls[0]?.subject ?? "class"}` : "Took part with some help",
        note: notes[s.id] || (weak ? `Needed support with ${weak.topic.toLowerCase()}.` : "Met today's learning objectives."),
        home: weak?.subject === "Maths" ? "Three 10-minute fraction practice sets, sent in the app." : "Read a short story together for 10 minutes and talk about three questions.",
      });
      d.notices.unshift({ id: uid(), parentId: s.parentId, text: `Today's report for ${s.name.split(" ")[0]} is ready.`, at: d.today, kind: "Daily report" });
    }
  });
}
export function decideReview(testId: string, reviewId: string, mark: number) {
  mutate((d) => { const a = d.assessments.find((x) => x.id === testId)!; const v = a.reviews.find((x) => x.id === reviewId)!; v.final = mark; });
}
export function releaseTest(testId: string) {
  mutate((d) => {
    const a = d.assessments.find((x) => x.id === testId)!;
    /* The teacher's decision replaces the AI's suggestion in the final mark */
    for (const v of a.reviews) if (v.final !== undefined && a.marks[v.studentId]) {
      const t = a.marks[v.studentId];
      t[v.topic] = Math.max(0, Math.min(a.topics[v.topic].max, t[v.topic] + v.final - v.ai));
    }
    a.stage = "released";
    for (const sid of Object.keys(a.marks)) {
      const s = student(d, sid)!;
      d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${a.title} results are out for ${s.name.split(" ")[0]}: ${total(a, sid)} of ${maxOf(a)}, with what to practise this week.`, at: d.today, kind: "Results" });
    }
  });
}
export function updateFlag(id: string, by: string, change: Partial<Flag>, note: string) {
  mutate((d) => { const f = d.flags.find((x) => x.id === id)!; Object.assign(f, change); if (change.status && change.status !== "New") f.verified = true; log(f, by, note, d.today); });
}
export function payVoucher(id: string, method: string) {
  mutate((d) => {
    const v = d.vouchers.find((x) => x.id === id)!; v.paid = v.amount; v.method = method; v.paidOn = d.today; v.instalment = false;
    const s = student(d, v.studentId)!;
    d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${v.month} fee received for ${s.name.split(" ")[0]} (${rs(v.amount)} by ${method}).`, at: d.today, kind: "Fees" });
  });
}
export function remind(ids: string[]) {
  mutate((d) => {
    for (const id of ids) {
      const v = d.vouchers.find((x) => x.id === id)!; v.reminders++;
      const s = student(d, v.studentId)!;
      d.notices.unshift({ id: uid(), parentId: s.parentId, text: `Reminder: ${v.month} fee of ${rs(v.amount)} for ${s.name.split(" ")[0]} is unpaid. Pay by Raast, JazzCash, Easypaisa or bank challan.`, at: d.today, kind: "Fees" });
    }
  });
}
export function addPlanSession(id: string, note: string, score: string) {
  mutate((d) => { const p = d.plans.find((x) => x.id === id)!; p.sessions.push({ date: d.today, note, score }); });
}
export function sendMessage(threadId: string | null, from: "parent" | "staff", text: string, make?: Omit<Thread, "id" | "msgs">) {
  mutate((d) => {
    let t = threadId ? d.threads.find((x) => x.id === threadId) : undefined;
    if (!t && make) { t = { id: uid(), ...make, msgs: [] }; d.threads.unshift(t); }
    t?.msgs.push({ from, text, at: d.today });
  });
}

/* ---------- Accountability ---------- */
export const principalOf = (d: Db, campusId: string) => staffOf(d, campus(d, campusId).principal);

/** Everything a teacher still owes, worked out from the records rather than typed in. */
export function pendingFor(d: Db, t: Staff) {
  const cls = d.classes.filter((k) => k.teacherId === t.id);
  const ids = cls.map((k) => k.id);
  const hw = d.homework.filter((h) => ids.includes(h.classId) && h.due < d.today && !h.checked);
  const replies = d.threads.filter((x) => x.staffId === t.id && x.msgs[x.msgs.length - 1]?.from === "parent");
  const queries = d.requests.filter((q) => q.owner === t.name && q.status !== "Resolved" && q.kind !== "Supply");
  const complaints = queries.filter((q) => q.kind === "Complaint");
  const lessons = Math.max(0, t.lessonsDue - t.lessonsDone);
  const unmarked = cls.filter((k) => d.students.some((s) => s.classId === k.id && (d.att[s.id] ?? "").endsWith("?")));
  const flags = openFlags(d).filter((f) => f.owner === t.name && f.due < d.today);
  const total = hw.length + replies.length + queries.length + lessons + unmarked.length + flags.length;
  return { hw, replies, queries, complaints, lessons, unmarked, flags, total };
}

export function admissions(d: Db, campusIds: string[]) {
  const cls = d.classes.filter((k) => campusIds.includes(k.campusId));
  const rows = cls.map((k) => { const n = d.students.filter((s) => s.classId === k.id).length; return { k, n, vacant: Math.max(0, k.cap - n), use: pct(n, k.cap) }; });
  const cap = rows.reduce((a, x) => a + x.k.cap, 0), enrolled = rows.reduce((a, x) => a + x.n, 0);
  return { rows, cap, enrolled, vacant: cap - enrolled, use: pct(enrolled, cap), target: cls.reduce((a, k) => a + k.target, 0), admitted: cls.reduce((a, k) => a + k.admitted, 0) };
}

export function parentService(d: Db, campusIds: string[]) {
  const q = d.requests.filter((x) => campusIds.includes(x.campusId) && x.kind !== "Supply");
  const done = q.filter((x) => x.status === "Resolved" && x.resolvedOn && x.opened);
  const took = done.map((x) => (new Date(x.resolvedOn!).getTime() - new Date(x.opened!).getTime()) / 864e5);
  const rated = done.filter((x) => x.rating);
  return {
    received: q.length, complaints: q.filter((x) => x.kind === "Complaint").length, resolved: done.length, pending: q.length - done.length,
    late: q.filter((x) => x.status !== "Resolved" && x.due < d.today).length,
    avgDays: took.length ? Math.round((took.reduce((a, b) => a + b, 0) / took.length) * 10) / 10 : 0,
    rating: rated.length ? Math.round((rated.reduce((a, x) => a + x.rating!, 0) / rated.length) * 10) / 10 : 0,
    ptm: d.parentLogs.filter((x) => campusIds.includes(x.campusId) && x.kind === "Parent-teacher meeting" && x.date.slice(0, 7) === d.today.slice(0, 7)).length,
    visits: d.parentLogs.filter((x) => campusIds.includes(x.campusId) && x.kind === "School visit" && x.date.slice(0, 7) === d.today.slice(0, 7)).length,
  };
}

export function checkHomework(id: string) {
  mutate((d) => { const h = d.homework.find((x) => x.id === id)!; h.checked = true; });
}
export function nudge(staffId: string, by: string, text: string) {
  mutate((d) => { d.nudges.unshift({ id: uid(), staffId, by, text, at: d.today }); });
}
/** The principal's decision on a red flag: it records the action and who owns it now, and tells the parent when they are part of it. */
export function decide(id: string, by: string, action: string, owner: string, tellParent?: string) {
  mutate((d) => {
    track(d, "Decided on a red flag", `${d.flags.find((x) => x.id === id)?.title}: ${action}`);
    const f = d.flags.find((x) => x.id === id)!;
    f.action = action; f.owner = owner; f.status = "Action planned"; f.verified = true; f.due = addDays(d.today, 3);
    const s = f.studentId ? student(d, f.studentId) : undefined;
    const told: string[] = [];
    const o = d.staff.find((x) => x.name === owner);
    if (o && owner !== by) { d.nudges.unshift({ id: uid(), staffId: o.id, by, text: `${by} asked you to act: ${action}.`, at: d.today }); told.push(`${owner} (app)`); }
    if (s && tellParent) { d.notices.unshift({ id: uid(), parentId: s.parentId, text: tellParent, at: d.today, kind: "School" }); told.push(`${parentOf(d, s).name} (app${d.waOn.School === false ? "" : " and WhatsApp"})`); }
    if (s && o && klass(d, s.classId).teacherId !== o.id) { const t = staffOf(d, klass(d, s.classId).teacherId); if (t.name !== by) { d.nudges.unshift({ id: uid(), staffId: t.id, by, text: `For your information: ${action}.`, at: d.today }); told.push(`${t.name} (app)`); } }
    log(f, by, `Decided: ${action}. Owner: ${owner}.${told.length ? ` Told: ${told.join(", ")}.` : ""}`, d.today);
  });
}
export function closeFlag(id: string, by: string, taken: string) {
  mutate((d) => {
    track(d, "Closed a red flag", `${d.flags.find((x) => x.id === id)?.title}: ${taken}`); const f = d.flags.find((x) => x.id === id)!; f.taken = taken; f.status = "Resolved"; f.closedOn = d.today; f.verified = true; log(f, by, `Closed: ${taken}`, d.today); });
}

/* ---------- Timetable and cover ---------- */
export const PERIODS = ["8:00", "8:45", "9:30", "10:30", "11:15", "12:00"];
const ACTIVITY = ["Library", "Games", "Computer lab"];
export type Slot = { classId: string; period: number; subject: string; teacherId: string | null };

/** Each class has six periods. Subject periods rotate between the campus's four subject teachers, so no one is in two rooms at once; library, games and lab periods give each teacher free periods. */
export function timetable(d: Db, campusId: string): Slot[] {
  const cls = d.classes.filter((k) => k.campusId === campusId && k.grade !== "M1");
  const ts = cls.map((k) => k.teacherId);
  const out: Slot[] = [];
  cls.forEach((k, i) => PERIODS.forEach((_, p) => {
    if ((p + i) % 3 === 2) return out.push({ classId: k.id, period: p, subject: ACTIVITY[(p + i) % 3 === 2 ? i % 3 : 0], teacherId: null });
    const t = ts[(i + p) % ts.length];
    out.push({ classId: k.id, period: p, subject: staffOf(d, t).subject ?? "Class", teacherId: t });
  }));
  const m1 = d.classes.find((k) => k.campusId === campusId && k.grade === "M1");
  if (m1) PERIODS.forEach((_, p) => out.push({ classId: m1.id, period: p, subject: "Montessori", teacherId: m1.teacherId }));
  return out;
}
export const onLeave = (d: Db, staffId: string, date = d.today) => d.leaves.some((l) => l.staffId === staffId && l.date === date && l.status === "Approved");
export const coverKey = (s: Slot) => `${s.classId}|${s.period}`;
/** Who actually teaches each slot today, after leave and cover. */
export function todaySlots(d: Db, campusId: string) {
  return timetable(d, campusId).map((s) => {
    /* Approved leave, or marked absent this morning, both empty the teacher's periods */
    const away = !!s.teacherId && (onLeave(d, s.teacherId) || (d.staffAtt[s.teacherId] ?? "").endsWith("A"));
    const cover = away ? d.cover[coverKey(s)] : undefined;
    return { ...s, away, cover, teaching: away ? cover ?? null : s.teacherId };
  });
}
/** Picks a free teacher for every uncovered period: not on leave, not teaching then, and with the lightest load today. */
export function autoCover(campusId: string, by: string) {
  mutate((d) => {
    track(d, "Assigned cover automatically", campus(d, campusId).name);
    const slots = todaySlots(d, campusId);
    const teachers = d.staff.filter((t) => t.campusId === campusId && t.role === "teacher" && !onLeave(d, t.id));
    const load = (id: string) => slots.filter((s) => s.teaching === id).length + Object.entries(d.cover).filter(([, v]) => v === id).length;
    for (const s of slots.filter((x) => x.away && !x.cover)) {
      const busy = new Set(todaySlots(d, campusId).filter((x) => x.period === s.period && x.teaching).map((x) => x.teaching));
      const free = teachers.filter((t) => !busy.has(t.id)).sort((a, b) => load(a.id) - load(b.id));
      if (free[0]) {
        d.cover[coverKey(s)] = free[0].id;
        d.nudges.unshift({ id: uid(), staffId: free[0].id, by, text: `Cover today: ${klass(d, s.classId).name}, period ${s.period + 1} (${PERIODS[s.period]}), ${s.subject}.`, at: d.today });
      }
    }
  });
}
export function setCover(key: string, staffId: string) {
  mutate((d) => { if (staffId) d.cover[key] = staffId; else delete d.cover[key]; track(d, "Changed cover", `${key.replace("|", ", period ")}: ${staffId ? staffOf(d, staffId).name : "none"}`); });
}
export function requestLeave(staffId: string, date: string, reason: string) {
  mutate((d) => { d.leaves.unshift({ id: uid(), staffId, date, reason, status: "Requested" }); });
}
export function decideLeave(id: string, status: "Approved" | "Declined") {
  mutate((d) => { const l = d.leaves.find((x) => x.id === id)!; l.status = status; track(d, `${status} leave`, `${staffOf(d, l.staffId).name}, ${nice(l.date)}`); d.nudges.unshift({ id: uid(), staffId: l.staffId, by: "Principal", text: `Your leave for ${nice(l.date)} was ${status.toLowerCase()}.`, at: d.today }); });
}

/* ---------- Teacher quality score ---------- */
export const QS_PARTS: { key: string; label: string }[] = [
  { key: "lessons", label: "Lesson plans submitted" },
  { key: "syllabus", label: "Syllabus covered" },
  { key: "homework", label: "Homework checked" },
  { key: "progress", label: "Student learning outcomes" },
  { key: "classroom", label: "Classroom management" },
  { key: "conduct", label: "Professional conduct" },
  { key: "attendance", label: "Own attendance" },
  { key: "parents", label: "Parent satisfaction" },
  { key: "queries", label: "Parent queries resolved" },
  { key: "feedback", label: "Student feedback" },
];
export const WEIGHTS: Record<string, number> = { lessons: 15, syllabus: 10, homework: 10, progress: 20, classroom: 10, conduct: 5, attendance: 5, parents: 10, queries: 5, feedback: 10 };
/** Every part comes from records: lesson logs, homework checks, released marks, attendance, parent ratings and student feedback. */
export function quality(d: Db, t: Staff) {
  const ids = d.classes.filter((k) => k.teacherId === t.id).map((k) => k.id);
  const hw = d.homework.filter((h) => ids.includes(h.classId) && h.due < d.today);
  const tests = d.assessments.filter((a) => ids.includes(a.classId) && a.stage === "released");
  const q = d.requests.filter((x) => x.owner === t.name && x.kind !== "Supply");
  const rated = q.filter((x) => x.rating);
  const fb = feedbackFor(d, t).at(-1)?.score ?? 4;
  const obs = d.observations.filter((o) => o.staffId === t.id);
  const ob = (k: "management" | "engagement" | "conduct") => (obs.length ? Math.round((obs.reduce((n, o) => n + o[k], 0) / obs.length) * 20) : 80);
  const syl = d.syllabus[t.id];
  const parts: Record<string, number> = {
    lessons: pct(t.lessonsDone, t.lessonsDue || 1) || (t.role === "montessori" ? 95 : 0),
    homework: hw.length ? pct(hw.filter((h) => h.checked).length, hw.length) : 90,
    progress: tests.length ? Math.min(100, Math.round(tests.reduce((n, a) => n + classAvg(a), 0) / tests.length / 0.75)) : 85,
    attendance: staffRate(d, t.id),
    syllabus: syl ? Math.min(100, pct(syl.covered, syl.planned)) : 95,
    classroom: Math.round((ob("management") + ob("engagement")) / 2),
    conduct: ob("conduct"),
    parents: rated.length ? Math.round((rated.reduce((n, x) => n + x.rating!, 0) / rated.length) * 20) : 80,
    queries: q.length ? pct(q.filter((x) => x.status === "Resolved").length, q.length) : 90,
    feedback: Math.round(fb * 20),
  };
  const w = d.weights ?? WEIGHTS;
  const sum = QS_PARTS.reduce((n, x) => n + (w[x.key] ?? 0), 0) || 1;
  const score = Math.round(QS_PARTS.reduce((n, x) => n + parts[x.key] * (w[x.key] ?? 0), 0) / sum);
  const band = score >= 88 ? "Outstanding" : score >= 75 ? "Good" : score >= 62 ? "Needs support" : "Concern";
  return { parts, score, band };
}

/* ---------- Records ---------- */
export const QUARTER = "Q3";
export const FEEDBACK_QS = ["Explains things clearly", "Lessons are interesting", "Treats every student fairly", "Helps when I am stuck", "Gives useful feedback on my work"];
/** Earlier quarters from the stored history; the current quarter from the answers parents' children give in the app. */
export function feedbackFor(d: Db, t: Staff) {
  const now = d.feedbackEntries.filter((f) => f.staffId === t.id && f.quarter === QUARTER);
  const cur = now.length ? [{ q: QUARTER, score: Math.round((now.reduce((n, f) => n + f.scores.reduce((a, b) => a + b, 0) / f.scores.length, 0) / now.length) * 10) / 10, responses: now.length }] : [];
  return [...(t.feedback ?? []), ...cur];
}
export const staffRate = (d: Db, id: string) => { const row = (d.staffAtt[id] ?? "").replace(/[?V]/g, ""); return row.length ? pct(row.split("").filter((c) => c !== "A").length, row.length) : 100; };
export const staffToday = (d: Db, id: string) => (d.staffAtt[id] ?? "?").slice(-1);
export function markStaff(id: string, m: "P" | "L" | "A") {
  mutate((d) => { d.staffAtt[id] = (d.staffAtt[id] ?? "?").slice(0, -1) + m; track(d, "Marked teacher attendance", `${staffOf(d, id).name}: ${m === "P" ? "in" : m === "L" ? "late" : "absent"}`); });
}
export function logClass(x: Omit<ClassLog, "id" | "verified">) { mutate((d) => { d.classLogs.unshift({ ...x, id: uid(), verified: false }); }); }
export function verifyClass(id: string, by: string, ok: boolean) {
  mutate((d) => { const c = d.classLogs.find((x) => x.id === id)!; track(d, ok ? "Verified a class" : "Rejected a class", `${staffOf(d, c.staffId).name}: ${c.kind}, ${c.topic}`); if (ok) { c.verified = true; c.by = by; } else d.classLogs = d.classLogs.filter((x) => x.id !== id); });
}
export function logParent(x: Omit<ParentLog, "id">) { mutate((d) => { d.parentLogs.unshift({ ...x, id: uid() }); }); }
export function observe(x: Omit<Observation, "id">) { mutate((d) => { d.observations.unshift({ ...x, id: uid() }); track(d, "Observed a class", `${staffOf(d, x.staffId).name}: ${x.management}/${x.engagement}/${x.conduct}`); }); }
export function giveFeedback(staffId: string, scores: number[], from: string) { mutate((d) => { d.feedbackEntries.push({ id: uid(), staffId, quarter: QUARTER, scores, at: d.today, from }); }); }
export const contribution = (d: Db, t: Staff) => {
  const logs = d.classLogs.filter((x) => x.staffId === t.id && x.verified);
  const ex = logs.filter((x) => x.kind === "Extra class"), rem = logs.filter((x) => x.kind === "Remedial class");
  return { extra: ex.length, extraHours: Math.round(ex.reduce((n, x) => n + x.minutes, 0) / 60), remedial: rem.length, remedialPlanned: t.remedialPlanned ?? rem.length, supported: rem.reduce((n, x) => n + x.students, 0) };
};

/* ---------- KPI settings ---------- */
export const RULES: Rules = { hwMiss: 2, absRun: 3, checkDays: 2, queryDays: 3, declinePts: 15, pendingMax: 4, lowFill: 80, lowRating: 4, escalateDays: 2 };
export const KPIS: Kpi[] = [
  { key: "fill", name: "Seats filled", area: "Admissions", formula: "Enrolled children / approved seats", unit: "%", target: 90, alert: 80, better: "higher", owner: "Head office", freq: "Monthly" },
  { key: "admit", name: "New admissions against target", area: "Admissions", formula: "Admissions this session / admission target", unit: "%", target: 100, alert: 80, better: "higher", owner: "Principal", freq: "Monthly" },
  { key: "attStudents", name: "Student attendance", area: "Attendance", formula: "Present or late marks / all marks, last 20 school days", unit: "%", target: 95, alert: 90, better: "higher", owner: "Class teacher", freq: "Daily" },
  { key: "attStaff", name: "Teacher attendance", area: "Attendance", formula: "Days present or late / school days, leave excluded", unit: "%", target: 97, alert: 93, better: "higher", owner: "Principal", freq: "Daily" },
  { key: "lessons", name: "Lesson plans submitted", area: "Academics", formula: "Lesson records saved / lessons due", unit: "%", target: 100, alert: 90, better: "higher", owner: "Coordinator", freq: "Weekly" },
  { key: "syllabus", name: "Syllabus covered", area: "Academics", formula: "Topics taught / topics planned to date", unit: "%", target: 100, alert: 85, better: "higher", owner: "Coordinator", freq: "Monthly" },
  { key: "hwChecked", name: "Homework checked", area: "Academics", formula: "Past-due homework marked checked / past-due homework", unit: "%", target: 95, alert: 85, better: "higher", owner: "Coordinator", freq: "Weekly" },
  { key: "flagged", name: "Children with an open academic or homework flag", area: "Student performance", formula: "Children with an open Academic or Homework flag", unit: "", target: 5, alert: 15, better: "lower", owner: "Principal", freq: "Weekly" },
  { key: "behaviour", name: "Behaviour concerns this month", area: "Student performance", formula: "Concerns recorded by teachers in the last 30 days", unit: "", target: 10, alert: 25, better: "lower", owner: "Coordinator", freq: "Weekly" },
  { key: "qs", name: "Average teacher quality score", area: "Teacher performance", formula: "Weighted score from records (see the weights)", unit: "", target: 85, alert: 75, better: "higher", owner: "Principal", freq: "Quarterly" },
  { key: "pending", name: "Teachers with pending tasks", area: "Teacher performance", formula: "Teachers with any pending item / all teachers", unit: "%", target: 20, alert: 50, better: "lower", owner: "Principal", freq: "Daily" },
  { key: "rating", name: "Parent satisfaction", area: "Parent services", formula: "Average rating parents give after each closed query", unit: "/5", target: 4.5, alert: 4, better: "higher", owner: "Principal", freq: "Monthly" },
  { key: "resolve", name: "Days to resolve a parent query", area: "Parent services", formula: "Average days from opened to resolved", unit: " days", target: 2, alert: 3, better: "lower", owner: "Principal", freq: "Weekly" },
  { key: "ptm", name: "Parent-teacher meetings this month", area: "Parent services", formula: "Meetings logged this month", unit: "", target: 40, alert: 25, better: "higher", owner: "Principal", freq: "Monthly" },
  { key: "cover", name: "Periods covered today", area: "School operations", formula: "Periods with a teacher / all teaching periods today", unit: "%", target: 100, alert: 99, better: "higher", owner: "Principal", freq: "Daily" },
  { key: "dev", name: "Students in competitions and activities", area: "Student development", formula: "Children with a competition entry or recorded achievement / all children", unit: "%", target: 25, alert: 10, better: "higher", owner: "Coordinator", freq: "Termly" },
];
export const AREAS: KArea[] = ["Admissions", "Attendance", "Academics", "Student performance", "Teacher performance", "Parent services", "School operations", "Student development"];

/** The value of one KPI for a set of campuses, worked out from the records. */
export function kpiValue(d: Db, key: string, ids: string[]): number {
  const teachers = d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && ids.includes(t.campusId ?? ""));
  const studs = d.students.filter((s) => ids.includes(s.campusId));
  switch (key) {
    case "fill": return admissions(d, ids).use;
    case "admit": { const a = admissions(d, ids); return pct(a.admitted, a.target); }
    case "attStudents": return attRate(d, studs.map((s) => s.id));
    case "attStaff": return teachers.length ? Math.round(teachers.reduce((n, t) => n + staffRate(d, t.id), 0) / teachers.length) : 100;
    case "lessons": return pct(teachers.reduce((n, t) => n + t.lessonsDone, 0), teachers.reduce((n, t) => n + t.lessonsDue, 0));
    case "syllabus": { const s = teachers.map((t) => d.syllabus[t.id]).filter(Boolean); return pct(s.reduce((n, x) => n + x.covered, 0), s.reduce((n, x) => n + x.planned, 0)); }
    case "hwChecked": { const cls = d.classes.filter((k) => ids.includes(k.campusId)).map((k) => k.id); const hw = d.homework.filter((h) => cls.includes(h.classId) && h.due < d.today); return hw.length ? pct(hw.filter((h) => h.checked).length, hw.length) : 100; }
    case "flagged": return new Set(openFlags(d).filter((f) => ids.includes(f.campusId) && f.studentId && (f.cat === "Academic" || f.cat === "Homework")).map((f) => f.studentId)).size;
    case "behaviour": return d.behaviour.filter((b) => b.kind === "Concern" && b.date >= addDays(d.today, -30) && studs.some((x) => x.id === b.studentId)).length;
    case "qs": return teachers.length ? Math.round(teachers.reduce((n, t) => n + quality(d, t).score, 0) / teachers.length) : 0;
    case "pending": return pct(teachers.filter((t) => pendingFor(d, t).total > 0).length, teachers.length);
    case "rating": return parentService(d, ids).rating;
    case "resolve": return parentService(d, ids).avgDays;
    case "ptm": return parentService(d, ids).ptm;
    case "cover": { const sl = ids.flatMap((id) => todaySlots(d, id)).filter((x) => x.teacherId); return pct(sl.filter((x) => x.teaching).length, sl.length); }
    case "dev": { const inn = new Set([...d.competitions.flatMap((x) => [...x.interested, ...x.results.map((r) => r.studentId)]), ...d.activities.flatMap((a) => a.studentIds ?? [])]); return pct(studs.filter((s) => inn.has(s.id)).length, studs.length); }
  }
  return 0;
}
/** "ok" on target, "warn" between the alert line and the target, "bad" past the alert line. */
export function kpiState(k: Kpi, v: number): "ok" | "warn" | "bad" {
  if (k.better === "higher") return v >= k.target ? "ok" : v >= k.alert ? "warn" : "bad";
  return v <= k.target ? "ok" : v <= k.alert ? "warn" : "bad";
}
export const fmtKpi = (k: Kpi, v: number) => `${v}${k.unit}`;
export function saveSettings(change: Partial<Pick<Db, "kpis" | "rules" | "weights" | "waOn">>) {
  mutate((d) => {
    const lines: string[] = [];
    for (const k of change.kpis ?? []) { const o = d.kpis.find((x) => x.key === k.key); if (o && (o.target !== k.target || o.alert !== k.alert || o.owner !== k.owner || o.freq !== k.freq)) lines.push(`${k.name}: target ${o.target} to ${k.target}, alert ${o.alert} to ${k.alert}${o.owner !== k.owner ? `, owner ${k.owner}` : ""}${o.freq !== k.freq ? `, ${k.freq.toLowerCase()}` : ""}`); }
    for (const [k, v] of Object.entries(change.rules ?? {})) if ((d.rules as Record<string, number>)[k] !== v) lines.push(`Rule ${k}: ${(d.rules as Record<string, number>)[k]} to ${v}`);
    for (const [k, v] of Object.entries(change.weights ?? {})) if (d.weights[k] !== v) lines.push(`Weight ${k}: ${d.weights[k]} to ${v}`);
    for (const [k, v] of Object.entries(change.waOn ?? {})) if (d.waOn[k] !== v) lines.push(`WhatsApp ${k}: ${v ? "on" : "off"}`);
    Object.assign(d, change);
    for (const l of lines) track(d, "Changed a setting", l);
  });
}

/* ---------- The rule engine ---------- */
/**
 * Runs after every change. Each rule looks at the records and raises a red flag with an owner and a due date,
 * once per thing it notices. Flags past their date by the escalation limit move up to head office.
 */
export function scan(d: Db) {
  if (!d.rules) return;
  const R = d.rules;
  const has = (rule: string) => d.flags.some((f) => f.rule === rule);
  const raise = (rule: string, f: Omit<Flag, "id" | "created" | "log" | "verified" | "status" | "rule">, tellParent?: string) => {
    if (has(rule)) return false;
    d.flags.unshift({ ...f, id: `f-${rule.replace(/[^a-z0-9-]/gi, "-")}`, rule, created: d.today, status: "New", verified: false, log: [{ at: d.today, by: "EduPulse", text: "Raised automatically from school records." }] });
    const s = f.studentId ? d.students.find((x) => x.id === f.studentId) : undefined;
    if (s && tellParent) d.notices.unshift({ id: uid(), parentId: s.parentId, text: tellParent, at: d.today, kind: "School" });
    const owner = d.staff.find((x) => x.name === f.owner);
    if (owner) d.nudges.unshift({ id: uid(), staffId: owner.id, by: "EduPulse", text: `New red flag for you: ${f.title}. ${f.action ?? ""}`.trim(), at: d.today });
    return true;
  };
  const prName = (cid: string) => staffOf(d, campus(d, cid).principal).name;
  const teacherOf = (classId: string) => staffOf(d, klass(d, classId).teacherId);
  scanDev(d, raise);

  for (const s of d.students) {
    /* Repeated missing homework: to the principal, and the parent hears about it */
    const past = d.homework.filter((h) => h.classId === s.classId && h.due < d.today).sort((a, b) => a.due.localeCompare(b.due));
    let run = 0;
    for (let i = past.length - 1; i >= 0 && past[i].subs[s.id] === "missing"; i--) run++;
    if (run >= R.hwMiss) raise(`hw:${s.id}:${past[past.length - 1].id}`, { cat: "Homework", campusId: s.campusId, studentId: s.id, title: `${s.name}: ${run} homework tasks missed in a row`, evidence: past.slice(-run).map((h) => `${h.subject}: ${h.title} not submitted (due ${nice(h.due)})`), owner: prName(s.campusId), due: addDays(d.today, 1), action: "Principal to decide: talk to the teacher, call the parents, or arrange counselling" }, `${s.name.split(" ")[0]} has missed ${run} homework tasks in a row. The school will be in touch.`);
    /* A run of absences: to the class teacher */
    const ab = streak(d.att[s.id] ?? "");
    if (ab >= R.absRun) raise(`abs:${s.id}`, { cat: "Attendance", campusId: s.campusId, studentId: s.id, title: `${s.name} absent ${ab} days in a row`, evidence: [`Absent on the last ${ab} school days`, "Parent told by the app"], owner: teacherOf(s.classId).name, due: addDays(d.today, 1), action: "Call the parents and record the reason" });
    /* Falling results: the latest test well below the child's earlier average */
    const tests = d.assessments.filter((a) => a.classId === s.classId && a.stage === "released" && a.marks[s.id]).sort((a, b) => a.date.localeCompare(b.date));
    if (tests.length >= 2) {
      const sc = tests.map((a) => pct(total(a, s.id), maxOf(a)));
      const before = sc.slice(0, -1).reduce((a, b) => a + b, 0) / (sc.length - 1);
      const last = tests[tests.length - 1];
      if (before - sc[sc.length - 1] >= R.declinePts && sc[sc.length - 1] < 55) raise(`decline:${s.id}:${last.id}`, { cat: "Academic", campusId: s.campusId, studentId: s.id, title: `${s.name}: results falling (${Math.round(before)}% to ${sc[sc.length - 1]}%)`, evidence: tests.map((a, i) => `${a.title}: ${sc[i]}%`), owner: teacherOf(s.classId).name, due: addDays(d.today, 3), action: "Class teacher to make an improvement plan" }, `${s.name.split(" ")[0]}'s latest ${last.subject} result was lower than usual. The teacher will share a short plan.`);
    }
  }
  for (const s of d.students) {
    /* Repeated behaviour concerns: three in two weeks go to the principal */
    const cs = concerns(d, s.id);
    if (cs.length >= 3) raise(`beh:${s.id}:${cs[0].date}`, { cat: "Behaviour", campusId: s.campusId, studentId: s.id, title: `${s.name}: ${cs.length} behaviour concerns in two weeks`, evidence: cs.map((b) => `${nice(b.date)}: ${b.category}`), owner: prName(s.campusId), due: addDays(d.today, 2), action: "Meet the child and the parents, and agree a plan with the class teacher" });
  }
  for (const h of d.homework) {
    /* Homework not checked within the allowed days */
    if (!h.checked && h.due < addDays(d.today, -R.checkDays)) { const t = teacherOf(h.classId); if (raise(`check:${h.id}`, { cat: "Teacher operations", campusId: klass(d, h.classId).campusId, staffId: t.id, title: `${t.name}: ${h.title} not checked after ${R.checkDays} days`, evidence: [`Due ${nice(h.due)}`, `${klass(d, h.classId).name}, ${h.subject}`], owner: prName(klass(d, h.classId).campusId), due: addDays(d.today, 1), action: "Remind the teacher and confirm it is checked" })) d.nudges.unshift({ id: uid(), staffId: t.id, by: "EduPulse", text: `Homework past its checking deadline: ${h.title} (${klass(d, h.classId).name}). Please check it today.`, at: d.today }); }
  }
  for (const q of d.requests) {
    /* A parent query past the allowed days */
    if (q.kind !== "Supply" && q.status !== "Resolved" && q.opened && q.opened < addDays(d.today, -R.queryDays)) if (raise(`query:${q.id}`, { cat: "Parent service", campusId: q.campusId, studentId: q.studentId, title: `${q.kind} not answered in ${R.queryDays} days: ${q.subject}`, evidence: [`Opened ${nice(q.opened)}`, `Owner: ${q.owner}`], owner: prName(q.campusId), due: addDays(d.today, 1), action: `Make sure ${q.owner} answers today` })) {
      (q.trail ??= []).push({ at: d.today, text: `Not answered in ${R.queryDays} days. Escalated to ${prName(q.campusId)}.` });
      const o = d.staff.find((x) => x.name === q.owner);
      if (o && o.name !== prName(q.campusId)) d.nudges.unshift({ id: uid(), staffId: o.id, by: "EduPulse", text: `Parent ${q.kind.toLowerCase()} "${q.subject}" is past its answer date. The principal has been told.`, at: d.today });
    }
  }
  for (const c of d.campuses) {
    const a = admissions(d, [c.id]);
    if (a.use < R.lowFill) raise(`fill:${c.id}`, { cat: "Admissions", campusId: c.id, title: `${c.name}: only ${a.use}% of seats filled`, evidence: [`${a.vacant} seats vacant`, `${a.admitted} new admissions of a target of ${a.target}`], owner: "Amna Rehman", due: addDays(d.today, 7), action: "Plan an admissions campaign for the emptiest classes" });
    const ps = parentService(d, [c.id]);
    if (ps.rating && ps.rating < R.lowRating) raise(`rating:${c.id}`, { cat: "Parent service", campusId: c.id, title: `${c.name}: parent satisfaction ${ps.rating} out of 5`, evidence: [`Target ${R.lowRating} or more`, `${ps.pending} queries pending, ${ps.avgDays} days to resolve`], owner: prName(c.id), due: addDays(d.today, 5), action: "Review the late queries and call the unhappy parents" });
    const gaps = todaySlots(d, c.id).filter((x) => x.away && !x.cover);
    const gapFlag = d.flags.find((f) => f.rule === `gap:${c.id}:${d.today}` && f.status !== "Resolved");
    if (gapFlag && !gaps.length) { gapFlag.status = "Resolved"; gapFlag.taken = "Cover assigned for every period"; gapFlag.closedOn = d.today; gapFlag.log.push({ at: d.today, by: "EduPulse", text: "Closed: every period now has a teacher." }); }
    if (gaps.length) raise(`gap:${c.id}:${d.today}`, { cat: "School operations", campusId: c.id, title: `${c.name}: ${gaps.length} periods with no teacher today`, evidence: gaps.map((x) => `${klass(d, x.classId).name}, period ${x.period + 1}, ${x.subject}`), owner: prName(c.id), due: d.today, action: "Assign cover before the period starts" });
  }
  for (const t of d.staff.filter((x) => x.role === "teacher" || x.role === "montessori")) {
    const p = pendingFor(d, t);
    if (p.total > R.pendingMax) raise(`pending:${t.id}:${d.today}`, { cat: "Teacher operations", campusId: t.campusId!, staffId: t.id, title: `${t.name}: ${p.total} tasks pending`, evidence: [`${p.hw.length} homework to check`, `${p.replies.length + p.queries.length} parent replies`, `${p.lessons} lesson records`], owner: prName(t.campusId!), due: addDays(d.today, 1), action: "Talk to the teacher and agree a time" });
  }
  /* Escalation: an open flag past its date by the limit goes up to head office */
  for (const f of d.flags) {
    if (!f.escalated && f.status !== "Resolved" && f.status !== "Dismissed" && f.due < addDays(d.today, -R.escalateDays) && f.cat !== "Wellbeing") {
      f.escalated = true;
      f.log.push({ at: d.today, by: "EduPulse", text: `Escalated to head office: ${R.escalateDays}+ days past the due date.` });
    }
  }
}

/* ---------- Audit, WhatsApp, behaviour and the student view ---------- */
const ROLE_NAME: Record<Role, string> = { office: "Head office", principal: "Principal", section: "Section head", coordinator: "Coordinator", teacher: "Teacher", montessori: "Montessori teacher", accounts: "Accounts", inclusion: "Inclusion lead", parent: "Parent", student: "Student" };
/** Who is signed in, for the audit trail. */
function who(d: Db) {
  const ss = sget();
  if (!ss) return { name: "System", role: "System" };
  const name = ss.role === "parent" ? d.parents.find((x) => x.id === ss.id)?.name : ss.role === "student" ? d.students.find((x) => x.id === ss.id)?.name : d.staff.find((x) => x.id === ss.id)?.name;
  return { name: name ?? "Someone", role: ROLE_NAME[ss.role] };
}
export function track(d: Db, action: string, detail: string) {
  const w = who(d);
  d.audit.unshift({ id: uid(), at: d.today, by: w.name, role: w.role, action, detail });
}
function sendWhatsApp(d: Db, seen: Set<string>) {
  if (!d.whatsapp) return;
  for (const n of d.notices) {
    if (seen.has(n.id)) continue;
    if (d.waOn[n.kind] === false) continue;
    const p = d.parents.find((x) => x.id === n.parentId);
    if (!p) continue;
    d.whatsapp.unshift({ id: uid(), parentId: p.id, phone: p.phone, text: n.text, kind: n.kind, at: d.today, status: Math.random() < 0.04 ? "Failed" : "Delivered" });
  }
}
export function logBehaviour(x: Omit<Behaviour, "id" | "date">) {
  mutate((d) => {
    d.behaviour.unshift({ ...x, id: uid(), date: d.today });
    const s = student(d, x.studentId)!;
    d.notices.unshift({ id: uid(), parentId: s.parentId, text: x.kind === "Positive" ? `Well done, ${s.name.split(" ")[0]}: ${x.category.toLowerCase()}.` : `${s.name.split(" ")[0]}'s teacher noted: ${x.category.toLowerCase()}. ${x.note}`.trim(), at: d.today, kind: "School" });
  });
}
export const concerns = (d: Db, sid: string, days = 14) => d.behaviour.filter((b) => b.studentId === sid && b.kind === "Concern" && b.date >= addDays(d.today, -days));


/* ---------- Parent queries: who answers, and the trail the parent can see ---------- */
export const QUERY_TOPICS: { key: string; label: string; to: "teacher" | "accounts" | "principal" }[] = [
  { key: "learning", label: "Learning and homework", to: "teacher" },
  { key: "behaviour", label: "Behaviour or friendships", to: "teacher" },
  { key: "meeting", label: "Meeting the teacher", to: "teacher" },
  { key: "fees", label: "Fees and payments", to: "accounts" },
  { key: "transport", label: "Transport", to: "principal" },
  { key: "other", label: "Something else", to: "principal" },
];
/** Learning goes to the class teacher, fees to accounts, everything else to the principal. */
export function routeQuery(d: Db, studentId: string, topic: string): Staff {
  const s = student(d, studentId)!;
  const to = QUERY_TOPICS.find((t) => t.key === topic)?.to ?? "principal";
  if (to === "teacher") return staffOf(d, klass(d, s.classId).teacherId);
  if (to === "accounts") return d.staff.find((x) => x.role === "accounts")!;
  return principalOf(d, s.campusId);
}
export function raiseQuery(studentId: string, kind: "Request" | "Complaint", topic: string, subject: string, text: string) {
  mutate((d) => {
    const s = student(d, studentId)!;
    const to = routeQuery(d, studentId, topic);
    const due = addDays(d.today, d.rules.queryDays);
    const first = s.name.split(" ")[0];
    d.requests.unshift({ id: uid(), kind, campusId: s.campusId, from: `Parent of ${s.name}`, studentId, subject, text, owner: to.name, due, status: "Open", replies: [], opened: d.today, topic, trail: [{ at: d.today, text: `Sent by ${parentOf(d, s).name}. Went to ${to.name}, ${to.title.toLowerCase()}.` }] });
    d.nudges.unshift({ id: uid(), staffId: to.id, by: "EduPulse", text: `New parent ${kind.toLowerCase()} about ${first}: "${subject}". Please answer by ${nice(due)}.`, at: d.today });
    d.notices.unshift({ id: uid(), parentId: s.parentId, text: `Your ${kind.toLowerCase()} "${subject}" went to ${to.name}. You will hear back by ${nice(due)}.`, at: d.today, kind: "Request" });
  });
}
export function answerQuery(id: string, by: string, text: string, close: boolean) {
  mutate((d) => {
    const q = d.requests.find((x) => x.id === id)!;
    q.replies.push({ by, text, at: d.today });
    q.status = close ? "Resolved" : "In progress";
    if (close) q.resolvedOn = d.today;
    (q.trail ??= []).push({ at: d.today, text: close ? `${by} answered and closed it. The parent was told.` : `${by} replied. The parent was told.` });
    const s = q.studentId ? student(d, q.studentId) : undefined;
    if (s) d.notices.unshift({ id: uid(), parentId: s.parentId, text: `Reply about "${q.subject}" from ${by}: ${text}`, at: d.today, kind: "Request" });
    track(d, close ? "Closed a parent query" : "Replied to a parent query", q.subject);
  });
}
export function passQuery(id: string, by: string, staffId: string) {
  mutate((d) => {
    const q = d.requests.find((x) => x.id === id)!;
    const to = staffOf(d, staffId);
    q.owner = to.name;
    (q.trail ??= []).push({ at: d.today, text: `${by} passed it to ${to.name}.` });
    d.nudges.unshift({ id: uid(), staffId: to.id, by, text: `${by} passed you a parent query: "${q.subject}". Please answer by ${nice(q.due)}.`, at: d.today });
    const s = q.studentId ? student(d, q.studentId) : undefined;
    if (s) d.notices.unshift({ id: uid(), parentId: s.parentId, text: `Your query "${q.subject}" is now with ${to.name}.`, at: d.today, kind: "Request" });
  });
}
export function rateQuery(id: string, n: number) {
  mutate((d) => { const q = d.requests.find((x) => x.id === id)!; q.rating = n; (q.trail ??= []).push({ at: d.today, text: `The parent rated the answer ${n} out of 5.` }); });
}

/* ---------- Who was told what: one log of every alert ---------- */
export type Sent = { id: string; at: string; to: string; toRole: string; text: string; channels: string[]; by: string; campusId?: string };
export function sentLog(d: Db, campusIds: string[]): Sent[] {
  const out: Sent[] = [];
  for (const n of d.notices) {
    const p = d.parents.find((x) => x.id === n.parentId);
    const kid = p ? d.students.find((x) => p.childIds.includes(x.id)) : undefined;
    if (!p || !kid || !campusIds.includes(kid.campusId)) continue;
    const wa = d.whatsapp.find((w) => w.parentId === p.id && w.text === n.text);
    out.push({ id: n.id, at: n.at, to: p.name, toRole: "Parent", text: n.text, channels: wa ? ["App", wa.status === "Failed" ? "WhatsApp (failed)" : "WhatsApp"] : ["App"], by: n.kind, campusId: kid.campusId });
  }
  for (const x of d.nudges) {
    const t = d.staff.find((y) => y.id === x.staffId);
    if (!t || (t.campusId && !campusIds.includes(t.campusId))) continue;
    out.push({ id: x.id, at: x.at, to: t.name, toRole: t.title.split(",")[0], text: x.text, channels: ["App"], by: x.by, campusId: t.campusId });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
/** A person's own inbox: what the school sent them. */
export function inboxFor(d: Db, role: Role, id: string) {
  if (role === "parent") return d.notices.filter((n) => n.parentId === id).map((n) => ({ id: n.id, at: n.at, text: n.text, from: n.kind }));
  if (role === "student") return [];
  return d.nudges.filter((n) => n.staffId === id).map((n) => ({ id: n.id, at: n.at, text: n.text, from: n.by }));
}

/* ---------- Falling behind: expected against actual, with the likely reasons ---------- */
export const EXPECTED = 60;
export type Reason = { key: string; title: string; evidence: string; weight: "High" | "Medium" | "Low" };
export type BehindRow = {
  s: Student; avg: number; level: "Falling behind" | "Watch" | "On track"; tests: { title: string; subject: string; date: string; pct: number; classPct: number }[];
  subjects: { name: string; pct: number }[]; topics: { subject: string; topic: string; pct: number; classPct: number }[];
  att: number; hw: { done: number; due: number }; concerns: number; participation: number; reasons: Reason[]; drop: number;
};
export function behind(d: Db, s: Student): BehindRow {
  const as = d.assessments.filter((a) => a.classId === s.classId && a.stage === "released" && a.marks[s.id]).sort((a, b) => a.date.localeCompare(b.date));
  const cls = d.students.filter((x) => x.classId === s.classId);
  const tests = as.map((a) => ({ title: a.title, subject: a.subject, date: a.date, pct: pct(total(a, s.id), maxOf(a)), classPct: classAvg(a) }));
  const avg = tests.length ? Math.round(tests.reduce((x, t) => x + t.pct, 0) / tests.length) : 0;
  const subjects = tests.map((t) => ({ name: t.subject, pct: t.pct }));
  const topics = as.flatMap((a) => a.topics.map((tp, i) => ({ subject: a.subject, topic: tp.name, pct: pct(a.marks[s.id][i], tp.max), classPct: topicAvg(a, i) }))).sort((a, b) => a.pct - a.classPct - (b.pct - b.classPct));
  const row = (d.att[s.id] ?? "").replace(/\?/g, "");
  const att = row.length ? pct(row.split("").filter((c) => c !== "A").length, row.length) : 100;
  const past = d.homework.filter((h) => h.classId === s.classId && h.due < d.today);
  const hw = { done: past.filter((h) => h.subs[s.id] === "done" || h.subs[s.id] === "late").length, due: past.length };
  const cs = concerns(d, s.id, 30).length;
  const ev = d.lessons.filter((l) => l.classId === s.classId && l.evidence[s.id]);
  const participation = ev.length ? pct(ev.filter((l) => l.evidence[s.id] === "yes").length, ev.length) : Math.round(Math.min(95, s.ab * 100));
  const drop = tests.length >= 2 ? Math.round(tests.slice(0, -1).reduce((x, t) => x + t.pct, 0) / (tests.length - 1)) - tests[tests.length - 1].pct : 0;
  const reasons: Reason[] = [];
  const gap = topics[0];
  if (gap && gap.classPct - gap.pct >= 15) reasons.push({ key: "topic", title: `A gap in ${gap.topic.toLowerCase()}`, evidence: `${gap.pct}% in ${gap.topic} (${gap.subject}) against a class average of ${gap.classPct}%`, weight: "High" });
  if (att < 90) reasons.push({ key: "att", title: "Missed learning time", evidence: `Attendance ${att}% over the last ${row.length} school days`, weight: att < 82 ? "High" : "Medium" });
  if (hw.due && hw.done / hw.due < 0.75) reasons.push({ key: "hw", title: "Practice at home is not happening", evidence: `${hw.due - hw.done} of ${hw.due} homework tasks not done`, weight: hw.done / hw.due < 0.5 ? "High" : "Medium" });
  if (drop >= 8) reasons.push({ key: "drop", title: "Results are dropping", evidence: `Latest test ${tests[tests.length - 1].pct}%, ${drop} points below the earlier average`, weight: drop >= 15 ? "High" : "Medium" });
  if (cs) reasons.push({ key: "beh", title: "Attention or behaviour in class", evidence: `${cs} behaviour ${cs === 1 ? "note" : "notes"} in the last 30 days`, weight: cs >= 3 ? "High" : "Low" });
  const grade = d.classes.find((k) => k.id === s.classId)?.grade;
  const notYet = grade ? CURRICULUM.filter((o) => o.grade === grade && d.obs[s.id]?.[o.code] === "Not yet") : [];
  if (notYet.length >= 2) reasons.push({ key: "obj", title: "Not yet secure on taught objectives", evidence: `Not yet on ${notYet.length} objectives: ${notYet.slice(0, 3).map((o) => o.code).join(", ")}`, weight: notYet.length >= 4 ? "High" : "Medium" });
  if (!reasons.length && avg < EXPECTED) reasons.push({ key: "pace", title: "A slower pace across subjects", evidence: `Average ${avg}% with no single gap, steady attendance and homework`, weight: "Medium" });
  const level = avg && (avg < EXPECTED - 12 || (avg < EXPECTED && drop >= 8)) ? "Falling behind" : avg && avg < EXPECTED ? "Watch" : "On track";
  return { s, avg, level, tests, subjects, topics, att, hw, concerns: cs, participation, reasons, drop };
}
export function behindList(d: Db, ids: Set<string> | string[]) {
  const set = ids instanceof Set ? ids : new Set(ids);
  return d.students.filter((s) => set.has(s.id) && !s.classId.endsWith("m1")).map((s) => behind(d, s)).filter((b) => b.level !== "On track").sort((a, b) => a.avg - b.avg);
}
const ACTIVITY_BANK: Record<string, string[]> = {
  Fractions: ["Fraction strips: build halves, quarters and eighths", "Pizza slices: add two fractions with pictures first", "Five-minute fraction warm-up at the start of each maths lesson"],
  "Word problems": ["Read, draw, solve: draw the problem before working it out", "One real-life word problem a day, read aloud", "Underline the numbers and circle the question"],
  Decimals: ["Money shop: prices with rupees and paisa", "Place-value chart with counters"],
  Geometry: ["Measure angles around the classroom", "Shape hunt with a partner"],
  Comprehension: ["Read a short passage together and ask three questions", "Picture-to-story: tell the story before reading it", "Paired reading with a stronger reader"],
  Grammar: ["Sentence building with word cards", "Spot the mistake: one sentence a day"],
  Writing: ["Write three sentences about a picture", "Plan with a mind map before writing"],
  Vocabulary: ["Word of the day with a drawing", "Match words to pictures"],
  "Living things": ["Label a plant on a real leaf", "Sort animals by where they live"],
  Matter: ["Solid, liquid, gas sorting game"],
  Forces: ["Push and pull hunt in the playground", "Three short forces practice sets in the app"],
};
/** The suggested plan for the teacher: two targets from the weakest topics, activities and strategies matched to the reasons. */
export function aiPlan(d: Db, b: BehindRow) {
  const weak = b.topics.filter((t) => t.pct < Math.max(EXPECTED, t.classPct - 10)).slice(0, 2);
  const targets = weak.map((t) => ({ subject: t.subject, topic: t.topic, now: t.pct, goal: Math.min(100, Math.max(EXPECTED, t.pct + 20)) }));
  const activities = weak.flatMap((t) => (ACTIVITY_BANK[t.topic] ?? [`Short daily practice in ${t.topic.toLowerCase()}`]).slice(0, 2).map((a) => ({ topic: t.topic, text: a })));
  const strategies: string[] = ["Small group of three for ten minutes, three times a week", "Praise effort out loud when the child tries"];
  if (b.reasons.some((r) => r.key === "att")) strategies.push("A catch-up pack for the lessons missed, and a call to the parents about attendance");
  if (b.reasons.some((r) => r.key === "hw")) strategies.push("Start homework in the last five minutes of class, so the child leaves knowing how");
  if (b.reasons.some((r) => r.key === "beh")) strategies.push("Seat near the teacher, with one clear job during group work");
  if (b.reasons.some((r) => r.key === "drop")) strategies.push("A quick chat with the child about what changed");
  const home = weak[0] ? `At home: ten minutes on ${weak[0].topic.toLowerCase()} each evening with the worksheet the teacher sends.` : "At home: ten minutes of reading each evening.";
  const summary = `${b.s.name.split(" ")[0]} is at ${b.avg}% against an expected ${EXPECTED}%. ${b.reasons[0] ? `The clearest reason is ${b.reasons[0].title.toLowerCase()}: ${b.reasons[0].evidence}.` : ""}`;
  return { targets, activities, strategies, home, summary, review: addDays(d.today, 14) };
}
export function startAiPlan(studentId: string, by: string) {
  mutate((d) => {
    const s = student(d, studentId)!;
    const b = behind(d, s);
    const p = aiPlan(d, b);
    const t = p.targets[0];
    d.plans.unshift({
      id: uid(), studentId, area: t?.subject ?? "Learning", gap: t ? `${t.topic} below the expected level` : "Below the expected level across subjects",
      baseline: t ? `${t.now}% in ${t.topic}` : `${b.avg}% average`, target: t ? `${t.goal}% in ${t.topic} by the review` : `${EXPECTED}% average`,
      strategies: [...p.activities.map((a) => a.text), ...p.strategies].join("; "), schedule: "10 minutes, three times a week", owner: by, start: d.today, review: p.review,
      status: "Active", restricted: false, sessions: [], source: "AI", subject: t?.subject, topic: t?.topic, baselinePct: t?.now ?? b.avg, targetPct: t?.goal ?? EXPECTED,
    });
    const sh = d.staff.find((x) => x.role === "section" && x.campusId === s.campusId && x.grades?.includes(klass(d, s.classId).grade));
    if (sh) d.nudges.unshift({ id: uid(), staffId: sh.id, by, text: `${by} started a learning plan for ${s.name}. Please review and approve it.`, at: d.today });
    d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${s.name.split(" ")[0]}'s teacher has started a short learning plan. ${p.home}`, at: d.today, kind: "School" });
    track(d, "Started a learning plan", `${s.name}: ${t?.topic ?? "general"}`);
  });
}
export function approvePlan(id: string, by: string) {
  mutate((d) => {
    const p = d.plans.find((x) => x.id === id)!; p.approvedBy = by;
    const o = d.staff.find((x) => x.name === p.owner);
    if (o) d.nudges.unshift({ id: uid(), staffId: o.id, by, text: `${by} approved the learning plan for ${student(d, p.studentId)!.name}.`, at: d.today });
    track(d, "Approved a learning plan", student(d, p.studentId)!.name);
  });
}
/** The latest result on the plan's topic, so the review compares numbers, not opinions. */
export function planNow(d: Db, p: Plan) {
  const nums = p.sessions.map((x) => { const m = x.score.match(/(\d+)\s*(?:of|\/)\s*(\d+)/); return m ? pct(+m[1], +m[2]) : /^\d+%$/.test(x.score) ? parseInt(x.score) : null; }).filter((x): x is number => x !== null);
  const base = p.baselinePct ?? (() => { const m = p.baseline.match(/(\d+)\s*(?:of|\/)\s*(\d+)/); return m ? pct(+m[1], +m[2]) : undefined; })();
  const goal = p.targetPct ?? (() => { const m = p.target.match(/(\d+)\s*(?:of|\/)\s*(\d+)/); return m ? pct(+m[1], +m[2]) : undefined; })();
  const now = nums.length ? nums[nums.length - 1] : base;
  if (base === undefined || goal === undefined || now === undefined) return null;
  const moved = goal === base ? 0 : Math.round(((now - base) / (goal - base)) * 100);
  const verdict = now >= goal ? "Target met: close the plan" : moved >= 40 ? "Improving: continue" : moved > 0 ? "Some progress: adapt the strategies" : "No change yet: change the plan or ask for help";
  return { base, now, goal, moved, verdict, points: [base, ...nums] };
}

/* ---------- Student development: curriculum, evidence, daily and weekly planning, supplies ---------- */
/* Sample objectives for the demo, written in the style of stage-based learning objectives (Cambridge Primary and Lower Secondary)
   and Pakistan's national curriculum. The school replaces them with its own scheme of work. */
export type Objective = { code: string; subject: string; grade: Grade; week: number; strand: string; text: string };
export const TERM = "Term 1";
export const WEEK_NOW = 13;
const OBJ_WEEKS = [3, 7, 11, 16];
const OBJ: [Grade, string, string, [string, string][]][] = [
  ["4", "English", "EN", [["Reading", "Reads a short story and retells the main events in order"], ["Writing", "Uses capital letters, full stops and question marks correctly"], ["Writing", "Writes a paragraph of five sentences on one topic"], ["Grammar", "Uses past and present tense correctly in speech and writing"]]],
  ["4", "Urdu", "UR", [["Reading", "Reads a short passage aloud with correct pronunciation"], ["Writing", "Writes joined letters neatly with correct spacing"], ["Grammar", "Uses nouns and verbs correctly in simple sentences"], ["Writing", "Writes a short letter to a friend"]]],
  ["4", "Maths", "MA", [["Number", "Reads and writes numbers up to 100,000"], ["Number", "Multiplies a 3-digit number by a 1-digit number"], ["Fractions", "Finds equivalent fractions using pictures"], ["Measurement", "Measures the perimeter of rectangles"]]],
  ["4", "Science", "SC", [["Living things", "Names the parts of a plant and what each part does"], ["Matter", "Sorts materials as solid, liquid or gas"], ["Physics", "Describes how sound is made by vibration"], ["Physics", "Builds a simple circuit and explains why the bulb lights"]]],
  ["4", "Social Studies", "SS", [["Geography", "Locates the provinces of Pakistan on a map"], ["Citizenship", "Explains the duties of a good citizen"], ["Geography", "Describes the main crops and industries of Punjab"], ["History", "Tells the story of the Pakistan Movement in simple words"]]],
  ["6", "English", "EN", [["Comprehension", "Identifies the main idea and supporting details in a text"], ["Writing", "Writes a descriptive paragraph using adjectives and adverbs"], ["Grammar", "Uses active and passive voice correctly"], ["Writing", "Writes a formal letter with the correct layout"]]],
  ["6", "Urdu", "UR", [["Reading", "Summarises a passage in own words"], ["Writing", "Writes an essay of 150 words with an introduction and conclusion"], ["Grammar", "Uses idioms and proverbs correctly in sentences"], ["Writing", "Writes an application to the principal"]]],
  ["6", "Maths", "MA", [["Fractions", "Adds and subtracts fractions with different denominators"], ["Word problems", "Solves two-step word problems"], ["Decimals", "Converts between fractions, decimals and percentages"], ["Geometry", "Measures and draws angles with a protractor"]]],
  ["6", "Science", "SC", [["Living things", "Explains that cells are the building blocks of living things"], ["Matter", "Describes the particle model of solids, liquids and gases"], ["Forces", "Explains balanced and unbalanced forces"], ["Earth and space", "Describes how the Earth's rotation causes day and night"]]],
  ["6", "Social Studies", "SS", [["Geography", "Reads latitude and longitude on a map"], ["History", "Describes the Indus Valley Civilisation"], ["Citizenship", "Explains how a democratic government works"], ["Geography", "Describes the climate regions of Pakistan"]]],
  ["8", "English", "EN", [["Reading", "Analyses a writer's choice of words and its effect"], ["Writing", "Writes an argument with reasons and evidence"], ["Grammar", "Uses reported speech correctly"], ["Speaking", "Gives a short presentation to the class"]]],
  ["8", "Urdu", "UR", [["Poetry", "Explains the central idea of a poem"], ["Writing", "Writes a story with a clear beginning, middle and end"], ["Grammar", "Uses correct punctuation in long sentences"], ["Writing", "Writes a report on a school event"]]],
  ["8", "Maths", "MA", [["Algebra", "Solves linear equations in one variable"], ["Number", "Works with ratios and direct proportion"], ["Geometry", "Finds the area of triangles and circles"], ["Data", "Draws and reads bar charts and pie charts"]]],
  ["8", "Science", "SC", [["Living things", "Describes the human digestive and circulatory systems"], ["Matter", "Writes word equations for simple chemical reactions"], ["Physics", "Explains how light reflects and refracts"], ["Physics", "Explains how electricity is generated and used safely"]]],
  ["8", "Social Studies", "SS", [["History", "Explains the causes and results of the War of 1857"], ["Citizenship", "Describes the main features of the 1973 Constitution"], ["Geography", "Explains how population growth affects resources"], ["Economy", "Describes Pakistan's trade with other countries"]]],
];
export const CURRICULUM: Objective[] = OBJ.flatMap(([grade, subject, ab, list]) => list.map(([strand, text], i) => ({ code: `${ab}${grade}.${i + 1}`, subject, grade, week: OBJ_WEEKS[i], strand, text })));
export const objective = (code: string) => CURRICULUM.find((o) => o.code === code);
export const objectivesFor = (grade: Grade, subject?: string) => CURRICULUM.filter((o) => o.grade === grade && (!subject || o.subject === subject));
export function coverage(d: Db, classId: string, subject?: string) {
  const k = klass(d, classId);
  const due = objectivesFor(k.grade, subject).filter((o) => o.week <= WEEK_NOW);
  const done = d.taught[classId] ?? [];
  const missing = due.filter((o) => !done.includes(o.code));
  return { due: due.length, taught: due.length - missing.length, pct: pct(due.length - missing.length, due.length), missing };
}
export function achieved(d: Db, classId: string, code: string) {
  const kids = d.students.filter((s) => s.classId === classId);
  const n = (st: ObsStatus) => kids.filter((s) => (d.obs[s.id]?.[code] ?? "Not assessed") === st).length;
  return { size: kids.length, achieved: n("Achieved"), emerging: n("Emerging"), notYet: n("Not yet"), pct: pct(n("Achieved"), kids.length) };
}
export function toggleTaught(classId: string, code: string, by: string) {
  mutate((d) => {
    const l = (d.taught[classId] ??= []);
    if (l.includes(code)) l.splice(l.indexOf(code), 1);
    else { l.push(code); track(d, "Objective taught", `${klass(d, classId).name}: ${code} (${by})`); }
  });
}
const OBS_ORDER: ObsStatus[] = ["Not assessed", "Not yet", "Emerging", "Achieved"];
export function cycleObs(sid: string, key: string) {
  mutate((d) => { const m = (d.obs[sid] ??= {}); const cur = m[key] ?? "Not assessed"; m[key] = OBS_ORDER[(OBS_ORDER.indexOf(cur) + 1) % OBS_ORDER.length]; });
}

/* Evidence: short notes on one child, kept in their learning record */
export type Note = { id: string; studentId: string; by: string; date: string; kind: "Observation" | "Achievement" | "Concern"; text: string; code?: string; shared?: boolean };
export function addNote(n: Omit<Note, "id" | "date">) {
  mutate((d) => {
    d.notes.unshift({ ...n, id: uid(), date: d.today });
    const s = d.students.find((x) => x.id === n.studentId);
    if (s && n.shared) d.notices.unshift({ id: uid(), parentId: s.parentId, text: `${n.kind === "Achievement" ? "Well done" : "A note"} from ${n.by} about ${s.name.split(" ")[0]}: ${n.text}`, at: d.today, kind: "Activity" });
  });
}

/* Flexible daily plan: how each lesson today is taught, and what happened */
export type DayMode = "Whole class" | "Groups" | "Individual";
export type DayEntry = { mode: DayMode; status?: "Done" | "Partly" | "Moved"; note?: string };
export const setDay = (key: string, patch: Partial<DayEntry>) => mutate((d) => { d.dayPlan[key] = { ...({ mode: "Whole class" } as DayEntry), ...d.dayPlan[key], ...patch }; });
/** Three groups for one objective, from what was observed: extend, practise, and work with the teacher. */
export function groupsFor(d: Db, classId: string, code: string) {
  const kids = d.students.filter((s) => s.classId === classId);
  const st = (s: Student) => d.obs[s.id]?.[code] ?? "Not assessed";
  const low = new Set(behindList(d, kids.map((s) => s.id)).filter((b) => b.level === "Falling behind").map((b) => b.s.id));
  return {
    teacher: kids.filter((s) => st(s) === "Not yet" || low.has(s.id)),
    practise: kids.filter((s) => !low.has(s.id) && (st(s) === "Emerging" || st(s) === "Not assessed")),
    extend: kids.filter((s) => !low.has(s.id) && st(s) === "Achieved"),
  };
}

/* Weekly lesson plans, in the common international layout:
   objectives, success criteria, prior learning, starter, main, plenary, differentiation, resources, assessment for learning, homework, reflection */
export type LessonPlan = {
  id: string; staffId: string; classId: string; subject: string; week: string; title: string; objectives: string[]; success: string[];
  prior: string; starter: string; main: string; plenary: string; support: string; core: string; challenge: string;
  resources: string; afl: string; homework: string; reflection?: string;
  status: "Draft" | "Submitted" | "Approved" | "Returned"; comment?: string; reviewedBy?: string; submitted?: string;
};
export const weekStart = (s: string, add = 0) => { const dt = new Date(s + "T12:00:00"); const day = (dt.getDay() + 6) % 7; return addDays(s, -day + add * 7); };
/** Lesson plans go to the section head for their grades; otherwise to the academic coordinator, then the principal. */
export function reviewerFor(d: Db, classId: string) {
  const k = klass(d, classId);
  return d.staff.find((s) => s.role === "section" && s.campusId === k.campusId && s.grades?.includes(k.grade))
    ?? d.staff.find((s) => s.role === "coordinator" && s.campusId === k.campusId) ?? staffOf(d, campus(d, k.campusId).principal);
}
export const canDo = (text: string) => { const [v, ...rest] = text.split(" "); const base = v.endsWith("ies") ? v.slice(0, -3) + "y" : v.endsWith("s") ? v.slice(0, -1) : v; return `I can ${base.toLowerCase()} ${rest.join(" ").replace(/ and (draws|writes|explains|retells|reads|uses)\b/g, (_, w: string) => ` and ${w.slice(0, -1)}`)}`; };
const RESOURCES: Record<string, string> = {
  English: "Reader, word cards, mini whiteboards", Urdu: "Urdu reader, word cards, chart paper", Maths: "Fraction strip sets, geometry boxes, mini whiteboards",
  Science: "Lab kit for the topic, worksheets, chart paper", "Social Studies": "Atlas, wall map, picture cards",
};
/** A first draft from the curriculum, so the teacher edits instead of writing from nothing. */
export function draftLessonPlan(d: Db, staffId: string, classId: string, subject: string, week: string): LessonPlan {
  const k = klass(d, classId);
  const done = d.taught[classId] ?? [];
  const next = objectivesFor(k.grade, subject).filter((o) => !done.includes(o.code)).slice(0, 2);
  const objs = next.length ? next : objectivesFor(k.grade, subject).slice(-1);
  const g = groupsFor(d, classId, objs[0].code);
  const first = (l: Student[]) => l.slice(0, 4).map((s) => s.name.split(" ")[0]).join(", ");
  const bank = ACTIVITY_BANK[objs[0].strand];
  return {
    id: uid(), staffId, classId, subject, week, title: `${subject}: ${objs[0].strand}`, objectives: objs.map((o) => o.code), success: objs.map((o) => canDo(o.text)),
    prior: objectivesFor(k.grade, subject).filter((o) => done.includes(o.code) && !objs.includes(o)).slice(-1).map((o) => o.text)[0] ?? "Work from the previous year",
    starter: "Five-minute recall quiz on last week's work, then share today's objective and success criteria.",
    main: bank ? bank.join(". ") + "." : "Model the skill with one worked example, guided practice in pairs, then independent practice at three levels.",
    plenary: "Exit ticket with two questions on the objective. Children rate their own confidence.",
    support: g.teacher.length ? `Work with ${first(g.teacher)} at the teacher's table, with worked examples.` : "Worked examples on the table for anyone who needs them.",
    core: "Guided practice in pairs, then the main task on their own.",
    challenge: g.extend.length ? `Extension task for ${first(g.extend)}: explain the method to a partner and make up a question.` : "An open question for early finishers.",
    resources: RESOURCES[subject] ?? "Textbook, worksheets", afl: "Questioning during practice, mini whiteboards, exit ticket.", homework: "One practice sheet on the objective, about 15 minutes.",
    status: "Draft",
  };
}
export function saveLessonPlan(p: LessonPlan, submit: boolean) {
  mutate((d) => {
    const i = d.lessonPlans.findIndex((x) => x.id === p.id);
    const next = { ...p, status: submit ? "Submitted" as const : p.status === "Returned" ? "Returned" as const : "Draft" as const, submitted: submit ? d.today : p.submitted };
    if (i >= 0) d.lessonPlans[i] = next; else d.lessonPlans.unshift(next);
    if (submit) { const r = reviewerFor(d, p.classId); d.nudges.unshift({ id: uid(), staffId: r.id, by: staffOf(d, p.staffId).name, text: `Lesson plan to review: ${klass(d, p.classId).name}, ${p.title}, week of ${nice(p.week)}`, at: d.today }); }
  });
}
export function reviewLessonPlan(id: string, by: string, ok: boolean, comment: string) {
  mutate((d) => {
    const p = d.lessonPlans.find((x) => x.id === id)!;
    p.status = ok ? "Approved" : "Returned"; p.reviewedBy = by; p.comment = comment || undefined;
    d.nudges.unshift({ id: uid(), staffId: p.staffId, by, text: ok ? `Your lesson plan was approved: ${p.title}, week of ${nice(p.week)}` : `Your lesson plan needs changes: ${p.title}. ${comment}`.trim(), at: d.today });
    track(d, ok ? "Lesson plan approved" : "Lesson plan returned", `${klass(d, p.classId).name}: ${p.title}`);
  });
}

/* Supplies: a request is checked against the stock room; what is missing is ordered, and the principal approves the purchase */
export type StockItem = { id: string; campusId: string; name: string; unit: string; qty: number; reorder: number; cost: number };
export type Purchase = { id: string; campusId: string; items: { stockId: string; qty: number }[]; cost: number; status: "Waiting" | "Approved" | "Declined"; by: string; at: string; requestId?: string; why: string };
export const plural = (u: string) => (u === "box" ? "boxes" : `${u}s`);
export const stockOf = (d: Db, id: string) => d.stock.find((s) => s.id === id)!;
export const coordinatorOf = (d: Db, campusId: string) => d.staff.find((s) => s.role === "coordinator" && s.campusId === campusId) ?? staffOf(d, campus(d, campusId).principal);
export const shortOf = (d: Db, r: Request) => (r.items ?? []).map((i) => ({ ...i, have: stockOf(d, i.stockId).qty })).filter((i) => i.have < i.qty);
const tellByName = (d: Db, name: string, by: string, text: string) => { const s = d.staff.find((x) => x.name === name); if (s) d.nudges.unshift({ id: uid(), staffId: s.id, by, text, at: d.today }); };
export function requestSupplies(fromId: string, items: { stockId: string; qty: number }[], subject: string, note: string) {
  mutate((d) => {
    const t = staffOf(d, fromId);
    const co = coordinatorOf(d, t.campusId!);
    const text = items.map((i) => `${i.qty} ${stockOf(d, i.stockId).name}`).join(", ") + (note ? `. ${note}` : "");
    d.requests.unshift({ id: uid(), kind: "Supply", campusId: t.campusId!, from: t.name, subject, text, owner: co.name, due: addDays(d.today, 3), status: "Open", replies: [], opened: d.today, items });
    d.nudges.unshift({ id: uid(), staffId: co.id, by: t.name, text: `Supply request: ${subject}`, at: d.today });
  });
}
export function issueSupply(id: string, by: string) {
  mutate((d) => {
    const r = d.requests.find((x) => x.id === id)!;
    for (const i of r.items ?? []) stockOf(d, i.stockId).qty -= i.qty;
    r.status = "Resolved"; r.resolvedOn = d.today; r.replies.push({ by, text: "Issued from the stock room.", at: d.today });
    tellByName(d, r.from, by, `Your supplies are ready to collect: ${r.subject}`);
    track(d, "Supplies issued", r.subject);
  });
}
export function orderSupply(id: string, by: string) {
  mutate((d) => {
    const r = d.requests.find((x) => x.id === id)!;
    const items = shortOf(d, r).map((i) => ({ stockId: i.stockId, qty: Math.max(i.qty - i.have, stockOf(d, i.stockId).reorder) }));
    const cost = items.reduce((n, i) => n + i.qty * stockOf(d, i.stockId).cost, 0);
    d.purchases.unshift({ id: uid(), campusId: r.campusId, items, cost, status: "Waiting", by, at: d.today, requestId: r.id, why: `For ${r.from}: ${r.subject}` });
    r.status = "In progress"; r.replies.push({ by, text: "Not enough in stock. Ordered and waiting for the principal's approval.", at: d.today });
    tellByName(d, r.from, by, `Your supply request is being ordered: ${r.subject}`);
    d.nudges.unshift({ id: uid(), staffId: campus(d, r.campusId).principal, by, text: `Purchase to approve: ${rs(cost)} for ${r.subject}`, at: d.today });
  });
}
export function reorderStock(stockId: string, by: string) {
  mutate((d) => {
    const s = stockOf(d, stockId);
    const qty = Math.max(s.reorder * 2 - s.qty, s.reorder);
    d.purchases.unshift({ id: uid(), campusId: s.campusId, items: [{ stockId, qty }], cost: qty * s.cost, status: "Waiting", by, at: d.today, why: `Stock room: ${s.name} below the reorder level` });
    d.nudges.unshift({ id: uid(), staffId: campus(d, s.campusId).principal, by, text: `Purchase to approve: ${rs(qty * s.cost)} for ${s.name}`, at: d.today });
  });
}
export function decidePurchase(id: string, by: string, ok: boolean) {
  mutate((d) => {
    const p = d.purchases.find((x) => x.id === id)!;
    p.status = ok ? "Approved" : "Declined";
    const co = coordinatorOf(d, p.campusId);
    d.nudges.unshift({ id: uid(), staffId: co.id, by, text: `Purchase ${ok ? "approved" : "declined"}: ${p.why}`, at: d.today });
    track(d, ok ? "Purchase approved" : "Purchase declined", `${rs(p.cost)}: ${p.why}`);
    if (!ok) return;
    /* In the demo the order arrives at once, so the stock goes up and a waiting request can be issued */
    for (const i of p.items) stockOf(d, i.stockId).qty += i.qty;
    const r = p.requestId ? d.requests.find((x) => x.id === p.requestId) : undefined;
    if (r && r.status !== "Resolved") {
      for (const i of r.items ?? []) stockOf(d, i.stockId).qty -= i.qty;
      r.status = "Resolved"; r.resolvedOn = d.today; r.replies.push({ by, text: "Purchase approved and delivered. Issued from the stock room.", at: d.today });
      tellByName(d, r.from, by, `Your supplies are ready to collect: ${r.subject}`);
    }
  });
}

function seedDev(d: Db) {
  const r = rng(424242);
  const week = weekStart(d.today), next = weekStart(d.today, 1);
  d.taught = {}; d.notes = []; d.dayPlan = {}; d.lessonPlans = []; d.purchases = [];
  const gaps: Record<string, string[]> = { "lhr-8-a": ["SC8.3"], "khi-8-a": ["SC8.3", "MA8.3", "EN8.3"], "isb-4-a": ["EN4.3"], "khi-6-b": ["UR6.3"] };
  for (const k of d.classes.filter((x) => x.grade !== "M1")) {
    d.taught[k.id] = objectivesFor(k.grade).filter((o) => o.week <= WEEK_NOW && !(gaps[k.id] ?? []).includes(o.code)).map((o) => o.code);
    for (const s of d.students.filter((x) => x.classId === k.id)) {
      const m = (d.obs[s.id] ??= {});
      for (const code of d.taught[k.id]) {
        const x = r();
        m[code] = x < 0.08 ? "Not assessed" : x < s.ab * 0.9 ? "Achieved" : x < s.ab + 0.18 ? "Emerging" : "Not yet";
      }
    }
  }
  const six = d.students.filter((s) => s.classId === "lhr-6-a");
  const low = [...six].sort((a, b) => a.ab - b.ab);
  for (const s of low.slice(0, 3)) d.obs[s.id]["MA6.1"] = "Not yet";
  d.notes.push(
    { id: "nt-1", studentId: six[0].id, by: "Sadia Anwar", date: d.today, kind: "Achievement", text: "Explained how to add 1/2 and 1/3 to the whole class.", code: "MA6.1", shared: true },
    { id: "nt-2", studentId: low[0].id, by: "Sadia Anwar", date: addDays(d.today, -1), kind: "Concern", text: "Still adds the denominators. Needs fraction strips before the next test.", code: "MA6.1" },
    { id: "nt-3", studentId: low[1].id, by: "Sadia Anwar", date: addDays(d.today, -2), kind: "Observation", text: "Works well in a pair, loses focus when working alone.", code: "MA6.2" },
    { id: "nt-4", studentId: six[3].id, by: "Mehwish Tariq", date: addDays(d.today, -3), kind: "Achievement", text: "Wrote a clear formal letter with the right layout on the first try.", code: "EN6.4", shared: true },
  );
  const plan = (staffId: string, classId: string, subject: string, wk: string, status: LessonPlan["status"], extra: Partial<LessonPlan> = {}) => {
    const p = draftLessonPlan(d, staffId, classId, subject, wk);
    d.lessonPlans.push({ ...p, id: `lp-${classId}-${subject}-${wk}`.toLowerCase().replace(/[^a-z0-9-]/g, "-"), status, submitted: status === "Draft" ? undefined : addDays(d.today, -2), ...extra });
  };
  plan("s-t-lhr-6a", "lhr-6-a", "Maths", week, "Approved", { reviewedBy: "Samina Malik", reflection: "Most children met the first criterion. Six need fraction strips again on Monday." });
  plan("s-t-lhr-3", "lhr-6-b", "English", week, "Approved", { reviewedBy: "Samina Malik" });
  plan("s-t-lhr-3", "lhr-6-b", "English", next, "Submitted");
  plan("s-t-lhr-4", "lhr-8-a", "Science", next, "Submitted");
  plan("s-t-lhr-1", "lhr-4-a", "Science", next, "Returned", { reviewedBy: "Rizwana Kausar", comment: "Please add a support task for the children who missed the circuits lesson." });
  const S: [string, string, number, number, number][] = [
    ["Playdough tubs", "tub", 4, 6, 450], ["Tracing sheets", "sheet", 120, 50, 10], ["Paper plates", "plate", 60, 20, 15], ["Fraction strip sets", "set", 8, 10, 650],
    ["Geometry boxes", "box", 30, 12, 900], ["Protractors", "piece", 12, 25, 120], ["Chart paper", "sheet", 140, 60, 25], ["Whiteboard markers", "piece", 48, 30, 90],
    ["Poster paint sets", "set", 9, 5, 1200], ["Lab gloves", "pair", 60, 40, 35], ["AA batteries", "piece", 18, 24, 80], ["Copy books", "book", 400, 150, 60],
  ];
  d.stock = d.campuses.flatMap((c, ci) => S.map(([name, unit, qty, reorder, cost], i) => ({ id: `sk-${c.id}-${i}`, campusId: c.id, name, unit, qty: ci === 0 ? qty : Math.round(qty * (1.3 + ci * 0.2)), reorder, cost })));
  const rq6 = d.requests.find((x) => x.id === "rq-6");
  if (rq6) { rq6.owner = "Rizwana Kausar"; rq6.items = [{ stockId: "sk-lhr-0", qty: 6 }, { stockId: "sk-lhr-1", qty: 40 }]; rq6.opened = addDays(d.today, -1); }
  d.requests.push(
    { id: "rq-8", kind: "Supply", campusId: "lhr", from: "Sadia Anwar", subject: "Fraction strips and protractors for Class 6-A", text: "6 fraction strip sets, 26 protractors. For the fractions and angles lessons.", owner: "Rizwana Kausar", due: addDays(d.today, 2), status: "Open", replies: [], opened: d.today, items: [{ stockId: "sk-lhr-3", qty: 6 }, { stockId: "sk-lhr-5", qty: 26 }] },
    { id: "rq-9", kind: "Supply", campusId: "lhr", from: "Nabeel Akhtar", subject: "Chart paper and markers for Class 4-A", text: "20 chart paper sheets, 10 whiteboard markers.", owner: "Rizwana Kausar", due: addDays(d.today, 3), status: "Open", replies: [], opened: d.today, items: [{ stockId: "sk-lhr-6", qty: 20 }, { stockId: "sk-lhr-7", qty: 10 }] },
  );
  d.purchases.push({ id: "pu-1", campusId: "lhr", items: [{ stockId: "sk-lhr-10", qty: 48 }], cost: 48 * 80, status: "Waiting", by: "Rizwana Kausar", at: addDays(d.today, -1), why: "Stock room: AA batteries below the reorder level" });
}
/** Stock below its reorder level raises a flag for the coordinator; it closes when the stock is back up. */
function scanDev(d: Db, raise: (rule: string, f: Omit<Flag, "id" | "created" | "log" | "verified" | "status" | "rule">) => boolean) {
  for (const s of d.stock ?? []) {
    const rule = `stock:${s.id}`;
    const open = d.flags.find((f) => f.rule === rule && f.status !== "Resolved");
    if (s.qty < s.reorder) {
      if (!d.flags.some((f) => f.rule === rule)) raise(rule, { cat: "School operations", campusId: s.campusId, title: `Low stock: ${s.name}`, evidence: [`${s.qty} ${plural(s.unit)} left, reorder level ${s.reorder}`], owner: coordinatorOf(d, s.campusId).name, due: addDays(d.today, 2), action: "Reorder from Supplies > Stock" });
    } else if (open) { open.status = "Resolved"; open.closedOn = d.today; open.log.push({ at: d.today, by: "EduPulse", text: "Stock is back above the reorder level." }); }
  }
}
