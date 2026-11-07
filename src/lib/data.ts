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
export type Klass = { id: string; campusId: string; name: string; grade: Grade; teacherId: string; room: string };
export type Role = "office" | "principal" | "teacher" | "montessori" | "accounts" | "inclusion" | "parent";
export type Staff = { id: string; name: string; role: Role; title: string; campusId?: string; subject?: string; present: number; lessonsDue: number; lessonsDone: number };
export type Student = { id: string; name: string; girl: boolean; classId: string; campusId: string; parentId: string; roll: number; ab: number; joined: string };
export type Parent = { id: string; name: string; phone: string; childIds: string[] };
export type Mark = "P" | "A" | "L" | "?";
export type Topic = { name: string; max: number };
export type Review = { id: string; studentId: string; q: string; topic: number; answer: string; scheme: string; ai: number; max: number; conf: number; why: string; final?: number };
export type Assessment = {
  id: string; classId: string; subject: string; title: string; date: string; topics: Topic[];
  stage: "scanned" | "review" | "released"; marks: Record<string, number[]>; reviews: Review[]; spread: "Low" | "High";
};
export type Homework = { id: string; classId: string; subject: string; title: string; set: string; due: string; subs: Record<string, "done" | "late" | "missing" | "open"> };
export type Lesson = { id: string; classId: string; date: string; subject: string; topic: string; objectives: string[]; status: "planned" | "taught"; evidence: Record<string, "yes" | "partly" | "no"> };
export type Report = { studentId: string; date: string; objectives: number; tasks: string; participation: string; note: string; home: string; present: Mark };
export type FlagCat = "Academic" | "Attendance" | "Fees" | "Homework" | "Wellbeing" | "Parent service" | "Teacher operations";
export type FlagStatus = "New" | "In review" | "Action planned" | "Resolved" | "Dismissed";
export type Flag = {
  id: string; cat: FlagCat; campusId: string; studentId?: string; staffId?: string; title: string; evidence: string[];
  owner: string; due: string; status: FlagStatus; verified: boolean; created: string; log: { at: string; by: string; text: string }[];
};
export type Plan = {
  id: string; studentId: string; area: string; gap: string; baseline: string; target: string; strategies: string; schedule: string;
  owner: string; start: string; review: string; status: "Active" | "Review due" | "Closed" | "Referred"; restricted: boolean;
  sessions: { date: string; note: string; score: string }[];
};
export type Voucher = { id: string; studentId: string; month: string; amount: number; due: string; paid: number; method?: string; paidOn?: string; instalment?: boolean; reminders: number };
export type Request = { id: string; kind: "Request" | "Complaint" | "Supply"; campusId: string; from: string; studentId?: string; subject: string; text: string; owner: string; due: string; status: "Open" | "In progress" | "Resolved"; replies: { by: string; text: string; at: string }[] };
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
export const DEMO = { office: "s-office", principal: "s-pr-lhr", teacher: "s-t-lhr-6a", montessori: "s-t-lhr-m1", accounts: "s-acc", inclusion: "s-inc", parent: "p-demo" };
const CAMPUS_TONE: Record<string, { weak: number; spread: "Low" | "High"; shift: number }> = { lhr: { weak: 0, spread: "Low", shift: 0 }, khi: { weak: 1, spread: "High", shift: -0.06 }, isb: { weak: 3, spread: "Low", shift: 0.05 } };

function seed(): Db {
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
  ];
  const TEACHERS: Record<string, string[]> = {
    lhr: ["Hina Aslam", "Nabeel Akhtar", "Sadia Anwar", "Mehwish Tariq", "Faraz Ali"],
    khi: ["Rubina Shaikh", "Kamran Lodhi", "Sana Memon", "Adnan Siddiqui", "Nazia Pirzada"],
    isb: ["Bushra Kiani", "Waseem Abbasi", "Farzana Gul", "Hammad Raja", "Lubna Satti"],
  };
  const classes: Klass[] = [];
  const GRADES: [Grade, string, string][] = [["M1", "M1", "Maths"], ["4", "4-A", "Science"], ["6", "6-A", "Maths"], ["6", "6-B", "English"], ["8", "8-A", "Science"]];
  for (const c of campuses) GRADES.forEach(([g, n, subj], i) => {
    const tid = c.id === "lhr" && n === "6-A" ? "s-t-lhr-6a" : c.id === "lhr" && n === "M1" ? "s-t-lhr-m1" : `s-t-${c.id}-${i}`;
    const due = 10, done = c.id === "khi" && i === 4 ? 6 : c.id === "isb" && i === 1 ? 8 : 10 - (r() < 0.25 ? 1 : 0);
    staff.push({ id: tid, name: TEACHERS[c.id][i], role: g === "M1" ? "montessori" : "teacher", title: g === "M1" ? "Montessori teacher" : `Class teacher, ${subj}`, campusId: c.id, subject: g === "M1" ? undefined : subj, present: 20 - (r() < 0.3 ? 1 : 0) - (r() < 0.1 ? 1 : 0), lessonsDue: due, lessonsDone: done });
    classes.push({ id: `${c.id}-${n.toLowerCase()}`, campusId: c.id, name: g === "M1" ? "Montessori M1" : `Class ${n}`, grade: g, teacherId: tid, room: g === "M1" ? "Garden room" : `Room ${10 + i * 3}` });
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
    const list: [string, string, number, number][] = [["Maths", "Fractions worksheet 4", -6, -2], ["English", "Write a letter to a friend", -5, -1], ["Science", "Label the parts of a plant", -3, 1], ["Urdu", "Read lesson 7 and answer 5 questions", -1, 2]];
    list.forEach(([subj, title, set, due], i) => {
      const subs: Homework["subs"] = {};
      for (const s of students.filter((x) => x.classId === k.id)) {
        const past = addDays(today, due) < today;
        const x = r();
        subs[s.id] = !past && x > s.ab ? "open" : x < s.ab * 0.92 ? "done" : x < s.ab ? "late" : "missing";
      }
      homework.push({ id: `hw-${k.id}-${i}`, classId: k.id, subject: subj, title, set: addDays(today, set), due: addDays(today, due), subs });
    });
  }
  for (const n of [6, 12]) for (const h of homework.filter((x) => x.classId === "lhr-6-a" && x.due < today)) h.subs[`st-lhr-6-a-${n}`] = "missing";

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
    if (v.due < today) { v.paid = v.amount; v.paidOn = addDays(v.due, -2); v.method = "Raast"; v.instalment = false; }
    else { v.paid = 0; v.paidOn = undefined; v.method = undefined; }
  }

  /* Early-warning flags */
  const nm = (id: string) => students.find((s) => s.id === id)!.name;
  const flags: Flag[] = [];
  const F = (cat: FlagCat, campusId: string, title: string, evidence: string[], owner: string, due: number, status: FlagStatus, extra: Partial<Flag> = {}) =>
    flags.push({ id: `f-${flags.length + 1}`, cat, campusId, title, evidence, owner, due: addDays(today, due), status, verified: status !== "New", created: addDays(today, -Math.max(0, 2 - due)), log: [{ at: addDays(today, -2), by: "EduPulse", text: "Signal created from school records." }], ...extra });
  for (const id of runs) { const s = students.find((x) => x.id === id)!; F("Attendance", s.campusId, `${s.name} absent 3 days in a row`, ["Absent on the last three school days", "No reason recorded by the parent", `Attendance this month ${pct(att[id].split("").filter((c) => c === "P" || c === "L").length, att[id].length)}%`], staff.find((t) => t.id === classes.find((c) => c.id === s.classId)!.teacherId)!.name, 1, "New", { studentId: id }); }
  F("Academic", "lhr", `${nm("st-lhr-6-a-6")}: fractions below target in three checks`, ["Fractions worksheet 4: 3 of 10", "Class quiz: 2 of 8 on fractions", "Two missing homework tasks"], "Sadia Anwar", 2, "In review", { studentId: "st-lhr-6-a-6" });
  F("Homework", "lhr", `${nm("st-lhr-6-a-12")}: two homework tasks missing`, ["Fractions worksheet 4 not submitted", "Letter to a friend not submitted"], "Sadia Anwar", 3, "New", { studentId: "st-lhr-6-a-12" });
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
    { id: "rq-6", kind: "Supply", campusId: "lhr", from: "Hina Aslam", subject: "Playdough and tracing sheets", text: "For the Transport theme: 6 tubs of playdough, 40 tracing sheets (letters m to s).", owner: "Kashif Javed", due: addDays(today, 2), status: "Open", replies: [] },
  ];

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

  const meetings: Meeting[] = [{ id: "mt-1", parentId: parents[5].id, staffId: "s-t-lhr-6a", slot: `${addDays(today, 2)} 13:00`, status: "Booked" }];
  const notices: Notice[] = [
    { id: "n-1", parentId: "p-demo", text: "October fees received for Ayesha and Ibrahim. Thank you.", at: addDays(today, -6), kind: "Fees" },
    { id: "n-2", parentId: "p-demo", text: "Parent-teacher meetings open next week. Book a slot in the app.", at: addDays(today, -1), kind: "School" },
  ];

  return {
    v: 1, today, days, campuses, classes, staff, students, parents, att, assessments, homework, lessons, reports: [],
    flags, plans, vouchers, requests, threads, obs, planner, plannerHistory, week: { theme: THEMES[0], sent: false }, meetings, notices,
  };
}

/* ---------- Store ---------- */
const KEY = "ep.db";
const VERSION = 1;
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
  fn(d);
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
      if (m === "A" && streak(d.att[id]) >= 3 && !d.flags.some((f) => f.studentId === id && f.cat === "Attendance" && f.status !== "Resolved")) {
        d.flags.unshift({ id: uid(), cat: "Attendance", campusId: k.campusId, studentId: id, title: `${s.name} absent ${streak(d.att[id])} days in a row`, evidence: [`Absent on the last ${streak(d.att[id])} school days`, "Parent notified by the app today"], owner: by, due: addDays(d.today, 1), status: "New", verified: false, created: d.today, log: [{ at: d.today, by: "EduPulse", text: "Created when attendance was marked." }] });
      }
    }
  });
}
export function recordLesson(id: string, evidence: Lesson["evidence"]) {
  mutate((d) => { const l = d.lessons.find((x) => x.id === id)!; l.evidence = evidence; l.status = "taught"; const t = staffOf(d, klass(d, l.classId).teacherId); t.lessonsDone = Math.min(t.lessonsDue, t.lessonsDone + 1); });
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
