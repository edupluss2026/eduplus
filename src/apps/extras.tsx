"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, Info, MessageCircle, Search, Smile, ThumbsDown, ThumbsUp, Trophy } from "lucide-react";
import {
  PERIODS, QUARTER, campus, concerns, klass, logBehaviour, nice, reportFor, saveSettings, staffOf, student, todaySlots, type Behaviour,
} from "@/lib/data";
import { Box, Btn, Fld, Page, Table, Tag, Tile, Who } from "./kit";
import type { Ctx } from "./scope";

/* ---------- Student: today ---------- */
export function StudentToday({ c }: { c: Ctx }) {
  const { d } = c;
  const me = student(d, c.s.id)!;
  const k = klass(d, me.classId);
  const slots = todaySlots(d, me.campusId).filter((s) => s.classId === k.id);
  const hw = d.homework.filter((h) => h.classId === k.id && h.due >= d.today);
  const tests = d.tests.filter((t) => t.classId === k.id && t.date >= d.today);
  const praise = d.behaviour.filter((b) => b.studentId === me.id && b.kind === "Positive").slice(0, 3);
  const r = reportFor(d, me.id);
  const fbDone = d.feedbackEntries.some((f) => f.from === `${c.s.id}:${me.id}` && f.quarter === QUARTER);
  return (
    <Page title={`Hi ${me.name.split(" ")[0]}!`} sub={`${k.name} · ${campus(d, me.campusId).name} · ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`}>
      {!fbDone && <Link href="/app/feedback" className="callout warm"><Smile size={17} /><span><b>{QUARTER} feedback is open.</b> Five quick questions about your class teacher. Nobody sees your name.</span></Link>}
      <div className="grid2">
        <Box title="Today's timetable">
          <ul className="list">{PERIODS.map((t, p) => { const s = slots.find((x) => x.period === p); return (
            <li key={p} className="item"><span className="ic"><b className="small">{p + 1}</b></span><span className="grow"><b>{s?.subject ?? "Free"}</b><small>{t}{s?.teaching ? ` · ${staffOf(d, s.teaching).name}` : ""}{s?.cover ? " (cover)" : ""}</small></span></li>
          ); })}</ul>
        </Box>
        <div className="stack">
          <Box title="Coming up">
            <div className="list">
              {tests.map((t) => <div key={t.id} className="item"><span className="ic warn"><CalendarCheck size={16} /></span><span className="grow"><b>{t.title}</b><small>{nice(t.date, { weekday: "long", day: "numeric", month: "short" })}</small></span><Tag t="Test" tone="warn" /></div>)}
              {hw.map((h) => <div key={h.id} className="item"><span className="ic"><CheckCircle2 size={16} /></span><span className="grow"><b>{h.subject}: {h.title}</b><small>Due {nice(h.due, { weekday: "long", day: "numeric", month: "short" })}</small></span><Tag t={h.subs[me.id] === "done" ? "Done" : "Open"} /></div>)}
              {!tests.length && !hw.length && <p className="empty">Nothing due. Enjoy reading something you like.</p>}
            </div>
          </Box>
          <Box title="Yesterday in class">
            <div className="kv"><span>Learning goals met</span><b>{r.objectives}%</b></div>
            <div className="kv"><span>Teacher&apos;s note</span><b style={{ fontWeight: 600, maxWidth: "65%" }}>{r.note}</b></div>
            <div className="callout warm"><Info size={17} /><span><b>Try at home:</b> {r.home}</span></div>
          </Box>
          {praise.length > 0 && <Box title="Well done"><ul className="list">{praise.map((b) => <li key={b.id} className="item"><span className="ic ok"><ThumbsUp size={16} /></span><span className="grow"><b>{b.category}</b><small>{nice(b.date)} · {staffOf(d, b.staffId).name}</small></span></li>)}</ul></Box>}
          <Link href="/app/competitions" className="item comp-cta"><span className="ic warn"><Trophy size={17} /></span><span className="grow"><b>{d.competitions.filter((x) => x.grades.includes(k.grade)).length} competitions you can enter</b><small>Ask at home, then register your interest</small></span></Link>
        </div>
      </div>
    </Page>
  );
}

/* ---------- Behaviour: praise and concerns ---------- */
const GOOD = ["Helped a classmate", "Led the group well", "Excellent effort", "Kind to a younger child", "Great question in class"];
const BAD = ["Disrupted the lesson", "Late to class", "Uniform not correct", "Unkind words to a classmate", "Phone out in class", "Homework not brought"];

export function BehaviourPage({ c }: { c: Ctx }) {
  const { d } = c;
  const teacher = c.role === "teacher";
  const kids = d.students.filter((s) => c.studentIds.has(s.id));
  const list = d.behaviour.filter((b) => c.studentIds.has(b.studentId)).sort((a, b) => b.date.localeCompare(a.date));
  const month = list.filter((b) => b.date >= d.days[0]);
  const repeat = kids.filter((s) => concerns(d, s.id).length >= 3);
  const [f, setF] = useState({ studentId: kids[0]?.id ?? "", kind: "Positive" as Behaviour["kind"], category: GOOD[0], note: "" });
  const [ok, setOk] = useState("");
  return (
    <Page title="Behaviour" sub="Praise and concerns, recorded as they happen. Parents are told at once. Three concerns in two weeks go to the principal.">
      <div className="tiles">
        <Tile label="Praise this month" value={month.filter((b) => b.kind === "Positive").length} tone="up" />
        <Tile label="Concerns this month" value={month.filter((b) => b.kind === "Concern").length} />
        <Tile label="Children with 3+ concerns" value={repeat.length} note="in the last two weeks" tone={repeat.length ? "down" : undefined} />
      </div>
      {teacher && (
        <Box title="Record">
          <div className="form">
            <Fld label="Child"><select value={f.studentId} onChange={(e) => setF({ ...f, studentId: e.target.value })}>{kids.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Fld>
            <Fld label="Type"><div className="seg">{(["Positive", "Concern"] as const).map((x) => <button key={x} type="button" className={f.kind === x ? `on ${x === "Positive" ? "yes" : "no"}` : ""} onClick={() => setF({ ...f, kind: x, category: x === "Positive" ? GOOD[0] : BAD[0] })}>{x === "Positive" ? "Praise" : "Concern"}</button>)}</div></Fld>
            <Fld label="What happened"><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{(f.kind === "Positive" ? GOOD : BAD).map((x) => <option key={x}>{x}</option>)}</select></Fld>
            <Fld label="Note (optional)"><input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Fld>
            <Btn kind="ink" onClick={() => { logBehaviour({ studentId: f.studentId, staffId: c.s.id, kind: f.kind, category: f.category, note: f.note.trim() }); setF({ ...f, note: "" }); setOk(`Saved, and ${student(d, f.studentId)!.name.split(" ")[0]}'s parent was told.`); }}>Save and tell the parent</Btn>
          </div>
          {ok && <p className="small ok-t">{ok}</p>}
        </Box>
      )}
      {repeat.length > 0 && (
        <Box title="Needs attention">
          <ul className="list">{repeat.map((s) => <li key={s.id} className="item"><span className="ic bad"><ThumbsDown size={16} /></span><span className="grow"><b>{s.name}</b><small>{klass(d, s.classId).name} · {concerns(d, s.id).map((b) => b.category.toLowerCase()).join(", ")}</small></span><Link className="b-btn line sm" href={`/app/students/${s.id}`}>Open</Link></li>)}</ul>
        </Box>
      )}
      <Box title="Recent">
        <Table rows={list.slice(0, 25)} rowKey={(b) => b.id} cols={[
          ["Date", (b) => nice(b.date)],
          ["Child", (b) => <span><b>{student(d, b.studentId)?.name}</b>{!teacher && <><br /><span className="tiny muted">{klass(d, student(d, b.studentId)!.classId).name}</span></>}</span>],
          ["", (b) => <Tag t={b.kind === "Positive" ? "Praise" : "Concern"} tone={b.kind === "Positive" ? "ok" : "warn"} />],
          ["What happened", (b) => <span>{b.category}{b.note && <><br /><span className="tiny muted">{b.note}</span></>}</span>],
          ["Recorded by", (b) => staffOf(d, b.staffId).name],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- Audit trail ---------- */
export function AuditPage({ c }: { c: Ctx }) {
  const { d } = c;
  const [q, setQ] = useState("");
  const rows = d.audit.filter((a) => !q || `${a.by} ${a.action} ${a.detail}`.toLowerCase().includes(q.toLowerCase())).map((a, i) => ({ a, i })).sort((x, y) => y.a.at.localeCompare(x.a.at) || x.i - y.i).map((x) => x.a);
  return (
    <Page title="Audit trail" sub="Every setting change and every decision, with who made it and when. Nobody can edit or delete this list.">
      <div className="search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name, action or detail" aria-label="Search the audit trail" /></div>
      <Box title={`${rows.length} entries`}>
        <Table rows={rows.slice(0, 80)} rowKey={(a) => a.id} cols={[
          ["When", (a) => nice(a.at)],
          ["Who", (a) => <Who name={a.by} sub={a.role} />],
          ["Action", (a) => <b>{a.action}</b>],
          ["Detail", (a) => <span className="small">{a.detail}</span>],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- WhatsApp alerts ---------- */
const WA_KINDS: [string, string][] = [
  ["Attendance", "Absent or late today"], ["Homework", "New homework and repeated missing homework"], ["Results", "Test results are out"],
  ["Fees", "Fee received and fee reminders"], ["School", "Messages from the principal and teachers, praise and concerns"], ["Daily report", "Today's report is ready"], ["Activity", "New class activity"],
];
export function WhatsAppPage({ c }: { c: Ctx }) {
  const { d } = c;
  const [on, setOn] = useState(d.waOn);
  const msgs = d.whatsapp;
  const toggle = (k: string) => { const next = { ...on, [k]: !on[k] }; setOn(next); saveSettings({ waOn: next }); };
  return (
    <Page title="WhatsApp alerts" sub="Parents get the alerts that matter on WhatsApp, as well as in the app. Choose which ones go out.">
      <div className="tiles">
        <Tile label="Sent today" value={msgs.filter((m) => m.at === d.today).length} />
        <Tile label="Delivered" value={msgs.filter((m) => m.status !== "Failed").length} tone="up" />
        <Tile label="Failed" value={msgs.filter((m) => m.status === "Failed").length} note="number may be wrong" tone={msgs.some((m) => m.status === "Failed") ? "down" : undefined} />
      </div>
      <div className="grid2">
        <Box title="Which alerts go on WhatsApp">
          {WA_KINDS.map(([k, note]) => (
            <label key={k} className="rule wa-t"><span><b>{k}</b><small className="muted">{note}</small></span>
              <span className={`switch ${on[k] ? "on" : ""}`}><input type="checkbox" checked={!!on[k]} onChange={() => toggle(k)} aria-label={`WhatsApp ${k}`} /><i /></span></label>
          ))}
          <p className="tiny muted">Uses the WhatsApp Business API in the real product. In this demo nothing leaves your browser.</p>
        </Box>
        <Box title="How a message looks">
          <div className="wa-bubble"><b>EduPulse · Gulberg Campus</b><p>Ayesha was marked absent today. Reply with a reason if you have one.</p><small>10:42 ✓✓</small></div>
        </Box>
      </div>
      <Box title="Sent">
        <Table rows={msgs.slice(0, 30)} rowKey={(m) => m.id} empty="Nothing sent yet. Mark attendance or send reports as a teacher, and messages appear here." cols={[
          ["To", (m) => <span><b>{d.parents.find((p) => p.id === m.parentId)?.name}</b><br /><span className="tiny muted">{m.phone}</span></span>],
          ["Type", (m) => m.kind],
          ["Message", (m) => <span className="small">{m.text}</span>],
          ["Status", (m) => <Tag t={m.status} tone={m.status === "Failed" ? "bad" : "ok"} />],
        ]} />
      </Box>
    </Page>
  );
}
export const WaNote = ({ c }: { c: Ctx }) => {
  const p = c.d.parents.find((x) => x.id === c.s.id);
  if (!p) return null;
  return <p className="tiny muted wa-note"><MessageCircle size={13} /> Important alerts also come on WhatsApp to {p.phone}.</p>;
};

/* ---------- Urdu: menus, tabs, headings and buttons ---------- */
const UR: Record<string, string> = {
  "Aaj": "آج", "Today": "آج", "Overview": "جائزہ", "School": "اسکول", "Teachers": "اساتذہ", "Students": "طلبہ", "Parents": "والدین", "Reports": "رپورٹس", "Settings": "ترتیبات",
  "My class": "میری کلاس", "Me": "میں", "Learning": "پڑھائی", "Fees": "فیس", "Talk": "بات کریں", "Feedback": "رائے", "Children": "بچے", "Homework": "ہوم ورک", "Tests": "ٹیسٹ",
  "Red flags": "انتباہ", "Support": "مدد", "Activities": "سرگرمیاں", "Messages": "پیغامات", "Meetings": "ملاقاتیں", "Meeting log": "ملاقاتوں کا ریکارڈ", "Requests": "درخواستیں",
  "Progress": "پیش رفت", "Attendance": "حاضری", "Competitions": "مقابلے", "Behaviour": "رویّہ", "Timetable and leave": "ٹائم ٹیبل اور چھٹی", "Extra classes": "اضافی کلاسیں",
  "My performance": "میری کارکردگی", "Pending tasks": "باقی کام", "Timetable": "ٹائم ٹیبل", "Performance": "کارکردگی", "Records": "ریکارڈ", "Support plans": "معاونتی منصوبے",
  "Exams": "امتحانات", "Queries": "سوالات", "Meetings and visits": "ملاقاتیں اور دورے", "KPIs": "کارکردگی کے اشاریے", "Admissions": "داخلے", "Results": "نتائج",
  "Branch comparison": "برانچوں کا موازنہ", "KPIs and alerts": "اشاریے اور انتباہ", "Audit trail": "تبدیلیوں کا ریکارڈ", "WhatsApp": "واٹس ایپ",
  "Needs you now": "ابھی آپ کی ضرورت ہے", "Record something": "کچھ درج کریں", "Coming up": "آنے والا", "Updates": "تازہ خبریں", "Today's timetable": "آج کا ٹائم ٹیبل",
  "Yesterday in class": "کل کلاس میں", "Well done": "شاباش", "Fees due": "واجب الادا فیس", "Nothing due": "کچھ واجب نہیں", "Attendance this month": "اس مہینے کی حاضری", "Class": "کلاس",
  "Switch role": "کردار بدلیں", "Reset demo data": "ڈیمو دوبارہ شروع کریں", "View website": "ویب سائٹ دیکھیں",
  "Approve": "منظور", "Decline": "نامنظور", "Remind": "یاد دہانی", "Verify": "تصدیق", "Reject": "رد کریں", "Assign cover": "متبادل استاد لگائیں", "Open": "کھولیں",
  "Call parents": "والدین کو کال", "Counselling": "کونسلنگ", "Teacher": "استاد", "Save attendance": "حاضری محفوظ کریں", "All present": "سب حاضر",
  "Present": "حاضر", "Late": "دیر سے", "Absent": "غیر حاضر", "In": "موجود", "Done": "مکمل", "Missing": "نامکمل", "Paid": "ادا شدہ", "Due": "واجب", "Overdue": "تاخیر",
  "Send daily reports": "روزانہ رپورٹ بھیجیں", "Mark checked": "چیک ہو گیا", "Set new homework": "نیا ہوم ورک دیں", "Send anonymously": "نام کے بغیر بھیجیں",
  "Register interest": "دلچسپی درج کریں", "Pay with": "ادائیگی کا طریقہ", "All vouchers": "تمام واؤچر", "Send to the school": "اسکول کو بھیجیں", "New request": "نئی درخواست",
  "Your requests": "آپ کی درخواستیں", "Booked": "طے شدہ", "Absences": "غیر حاضریاں", "Last 20 school days": "پچھلے ۲۰ اسکول کے دن", "In class": "کلاس میں",
  "Calendar of deadlines": "آخری تاریخوں کا کیلنڈر", "Website": "ویب سائٹ", "Certificate": "سرٹیفکیٹ", "Print or save as PDF": "پرنٹ یا پی ڈی ایف",
  "Lesson": "سبق", "Taught: everyone met the objectives": "پڑھا دیا: سب نے مقصد پورا کیا", "Some children did not": "کچھ بچوں نے نہیں کیا",
};
const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Good morning, (.+)$/, (m) => `صبح بخیر، ${m[1]}`],
  [/^Assalam o alaikum, (.+)$/, (m) => `السلام علیکم، ${m[1]}`],
  [/^Hi (.+)!$/, (m) => `السلام علیکم ${m[1]}!`],
  [/^Pay (Rs [\d,]+)$/, (m) => `${m[1]} ادا کریں`],
];
function urdu(t: string) {
  const k = t.trim();
  if (!k) return null;
  if (UR[k]) return t.replace(k, UR[k]);
  for (const [re, f] of PATTERNS) { const m = k.match(re); if (m) return t.replace(k, f(m)); }
  return null;
}
const LKEY = "ep.lang";
export function useUrdu() {
  const [ur, setUr] = useState(false);
  useEffect(() => { try { setUr(localStorage.getItem(LKEY) === "ur"); } catch {} }, []);
  const set = (v: boolean) => { setUr(v); try { localStorage.setItem(LKEY, v ? "ur" : "en"); } catch {} };
  return [ur, set] as const;
}
/** Swaps menu, tab, heading and button text for Urdu while it is switched on, and puts the English back when it is off. */
export function UrduLayer({ on }: { on: boolean }) {
  useEffect(() => {
    const root = document.querySelector(".app");
    if (!root || !on) return;
    const orig = new Map<Text, string>();
    const run = (node: Node) => {
      const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
        if (orig.has(n) || n.parentElement?.closest("input,textarea,select,.no-ur")) continue;
        const u = urdu(n.data);
        if (u) { orig.set(n, n.data); n.data = u; }
      }
    };
    run(root);
    root.classList.add("ur-on");
    const mo = new MutationObserver((list) => { mo.disconnect(); for (const m of list) { if (m.type === "characterData" && m.target instanceof Text) { orig.delete(m.target); run(m.target.parentNode ?? root); } m.addedNodes.forEach((x) => run(x)); } mo.observe(root, { subtree: true, childList: true, characterData: true }); });
    mo.observe(root, { subtree: true, childList: true, characterData: true });
    return () => { mo.disconnect(); orig.forEach((v, n) => { n.data = v; }); root.classList.remove("ur-on"); };
  }, [on]);
  return null;
}
