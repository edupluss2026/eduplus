"use client";
import Link from "next/link";
import { useState } from "react";
import { Bell, CalendarCheck, CheckCircle2, CreditCard, Info } from "lucide-react";
import { MILESTONES, QUARTER, addDays, attRate, klass, level, maxOf, mutate, nice, payVoucher, pct, reportFor, rs, staffOf, status, total, uid, type Db, type Student } from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tag, Tile, initials } from "./kit";
import { Dots } from "./students";
import { WaNote } from "./extras";
import type { Ctx } from "./scope";

/* Older children first, so the parent opens on the child with the most to read. */
const kidsOf = (c: Ctx) => c.d.students.filter((s) => c.studentIds.has(s.id)).sort((a, b) => Number(klass(c.d, a.classId).grade === "M1") - Number(klass(c.d, b.classId).grade === "M1"));

export function Kids({ kids, value, onChange }: { kids: Student[]; value: string; onChange: (id: string) => void }) {
  return <div className="kids">{kids.map((s) => <button key={s.id} className={s.id === value ? "on" : ""} onClick={() => onChange(s.id)}><span className="av">{initials(s.name)}</span>{s.name.split(" ")[0]}</button>)}</div>;
}
export function useKid(c: Ctx) {
  const kids = kidsOf(c);
  const [id, setId] = useState(kids[0]?.id ?? "");
  return { kids, kid: kids.find((s) => s.id === id) ?? kids[0], setId };
}

const UR: Record<string, string> = {
  "Read a short story together for 10 minutes and talk about three questions.": "آج دس منٹ مل کر ایک چھوٹی کہانی پڑھیں اور اس پر تین سوال کریں۔",
  "Three 10-minute fraction practice sets, sent in the app.": "ایپ میں بھیجے گئے کسروں کے تین مشقی سیٹ کریں، ہر ایک دس منٹ کا۔",
  "Find three things at home that start with the m sound.": "گھر میں تین چیزیں ڈھونڈیں جو م کی آواز سے شروع ہوں۔",
  "Met today's learning objectives.": "آج کے سیکھنے کے مقاصد پورے کیے۔",
  "Enjoyed circle time and traced the letter m.": "سرکل ٹائم میں خوب حصہ لیا اور حرف م لکھنے کی مشق کی۔",
  "Answered two questions in front of the class.": "کلاس کے سامنے دو سوالوں کے جواب دیے۔",
};
const urNote = (t: string) => UR[t] ?? (t.startsWith("Needed support with") ? "آج ایک موضوع میں استاد کی مدد کی ضرورت پڑی: " + t.replace("Needed support with ", "").replace(/[.;].*$/, "") : t);

function Report({ d, kid }: { d: Db; kid: Student }) {
  const [ur, setUr] = useState(false);
  const r = reportFor(d, kid.id);
  const present = r.present === "A" ? "Absent" : r.present === "L" ? "Late" : "Present";
  const mont = klass(d, kid.classId).grade === "M1";
  return (
    <Box title={r.sent ? "Today's report" : `Report from ${nice(r.date, { weekday: "long" })}`} action={<div className="lang"><button className={!ur ? "on" : ""} onClick={() => setUr(false)}>English</button><button className={ur ? "on" : ""} onClick={() => setUr(true)}>اردو</button></div>}>
      {!r.sent && <p className="tiny muted">Today&apos;s report arrives after the teacher sends it this afternoon.</p>}
      {ur ? (
        <div className="report ur" style={{ fontSize: 16 }}>
          <div className="big"><div className="ring" style={{ "--p": r.objectives } as React.CSSProperties}><b style={{ fontFamily: "var(--font-display)", direction: "ltr" }}>{r.objectives}%</b></div><div><b>{kid.name.split(" ")[0]} {present === "Present" ? "آج حاضر تھے" : present === "Late" ? "آج دیر سے آئے" : "آج غیر حاضر تھے"}</b><br />سیکھنے کے مقاصد: {r.objectives} فیصد مکمل</div></div>
          <div className="kv"><span>کام</span><b style={{ direction: "ltr" }}>{r.tasks}</b></div>
          <div className="kv"><span>استاد کا نوٹ</span><b>{urNote(r.note)}</b></div>
          <div className="callout warm"><span><b>گھر پر:</b> {urNote(r.home)}</span></div>
        </div>
      ) : (
        <div className="report">
          <div className="big"><div className="ring" style={{ "--p": r.objectives } as React.CSSProperties}><b>{r.objectives}%</b></div><div><b>{mont ? "Learning goals met" : "Learning objectives evidenced"}</b><br /><Tag t={present} /> <span className="small muted">{r.participation}</span></div></div>
          <div className="kv"><span>Tasks</span><b>{r.tasks}</b></div>
          <div className="kv"><span>Teacher note</span><b style={{ fontWeight: 600, maxWidth: "65%" }}>{r.note}</b></div>
          <div className="callout warm"><Info size={17} /><span><b>At home:</b> {r.home}</span></div>
        </div>
      )}
    </Box>
  );
}

export function ParentToday({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  if (!kid) return null;
  const k = klass(d, kid.classId);
  const due = d.vouchers.filter((v) => kids.some((s) => s.id === v.studentId) && v.paid < v.amount);
  const notes = d.notices.filter((n) => n.parentId === c.s.id).slice(0, 8);
  return (
    <Page title={`Assalam o alaikum, ${c.myName.split(" ")[0]}`} sub={`${kids.length} children at ${d.campuses.find((x) => x.id === kid.campusId)!.name}`}>
      <Kids kids={kids} value={kid.id} onChange={setId} />
      <WaNote c={c} />
      <div className="tiles">
        <Tile label="Class" value={k.name.replace("Class ", "")} note={`with ${staffOf(d, k.teacherId).name}`} />
        <Tile label="Attendance this month" value={`${attRate(d, [kid.id])}%`} />
        <Tile label="Fees due" value={due.length ? rs(due.reduce((n, v) => n + v.amount, 0)) : "Nothing due"} note={due.length ? `${due.length} vouchers` : "All paid. Thank you."} tone={due.some((v) => status(v, d.today) === "Overdue") ? "down" : undefined} href="/app/fees" />
      </div>
      {!d.feedbackEntries.some((f) => f.from === `${c.s.id}:${kid.id}` && f.quarter === QUARTER) && klass(d, kid.classId).grade !== "M1" && (
        <Link href="/app/feedback" className="callout warm"><Info size={17} /><span><b>{QUARTER} feedback is open.</b> Ask {kid.name.split(" ")[0]} five quick questions about the class teacher. It takes a minute.</span></Link>
      )}
      <Box title="Coming up">
        <div className="list">
          {d.tests.filter((t) => t.classId === kid.classId && t.date >= d.today).map((t) => <div key={t.id} className="item"><span className="ic warn"><CalendarCheck size={16} /></span><span className="grow"><b>{t.title}</b><small>{nice(t.date, { weekday: "long", day: "numeric", month: "short" })}</small></span><Tag t="Test" tone="warn" /></div>)}
          {d.homework.filter((h) => h.classId === kid.classId && h.due >= d.today).map((h) => <div key={h.id} className="item"><span className="ic"><CheckCircle2 size={16} /></span><span className="grow"><b>{h.subject}: {h.title}</b><small>Homework due {nice(h.due, { weekday: "long", day: "numeric", month: "short" })}</small></span><Tag t={h.subs[kid.id] === "done" ? "Done" : "Open"} /></div>)}
          {d.activities.filter((a) => a.classId === kid.classId && a.date > d.today).map((a) => <div key={a.id} className="item"><span className="ic ok"><CalendarCheck size={16} /></span><span className="grow"><b>{a.title}</b><small>{nice(a.date, { weekday: "long", day: "numeric", month: "short" })}</small></span><Tag t="Event" tone="info" /></div>)}
        </div>
      </Box>
      <div className="grid2">
        <Report key={kid.id} d={d} kid={kid} />
        <Box title="Updates" action={<Bell size={16} />}>
          <div className="list">{notes.map((n) => <div key={n.id} className="item"><span className={`ic ${n.kind === "Attendance" ? "warn" : n.kind === "Results" ? "ok" : ""}`}><Bell size={15} /></span><span className="grow"><b style={{ fontWeight: 600 }}>{n.text}</b><small>{n.kind} · {nice(n.at)}</small></span></div>)}</div>
          {!notes.length && <p className="empty">No updates yet.</p>}
        </Box>
      </div>
    </Page>
  );
}

export function ParentProgress({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  if (!kid) return null;
  const mont = klass(d, kid.classId).grade === "M1";
  const tests = d.assessments.filter((a) => a.classId === kid.classId && a.stage === "released").sort((a, b) => b.date.localeCompare(a.date));
  const pending = d.assessments.find((a) => a.classId === kid.classId && a.stage === "review");
  return (
    <Page title="Progress" sub="Results by topic, with what to practise next. Every mark is checked by a teacher before you see it.">
      <Kids kids={kids} value={kid.id} onChange={setId} />
      {pending && <div className="callout"><Info size={17} /><span>{pending.title} is being checked by the teacher. Results usually arrive within 48 hours of the test.</span></div>}
      {mont ? (
        <Box title="Milestones this term">
          {MILESTONES.map((g) => <div key={g.area} style={{ display: "grid", gap: 4 }}><b className="small">{g.area}</b>{g.items.map((m) => <div className="kv" key={m}><span>{m}</span><Tag t={d.obs[kid.id]?.[m] ?? "Not assessed"} /></div>)}</div>)}
        </Box>
      ) : tests.map((a, ti) => {
        const marks = a.marks[kid.id];
        const weak = a.topics.filter((t, i) => pct(marks[i], t.max) < 55);
        return (
          <Box key={a.id} title={`${a.title}: ${total(a, kid.id)} / ${maxOf(a)}`} action={<span className="tiny muted">{nice(a.date)}</span>}>
            <Table rows={a.topics.map((t, i) => ({ t, i }))} rowKey={(r) => r.t.name} cols={[
              ["Topic", (r) => r.t.name], ["Marks", (r) => `${marks[r.i]} / ${r.t.max}`], ["", (r) => <Bar p={pct(marks[r.i], r.t.max)} />], ["Status", (r) => <Tag t={level(pct(marks[r.i], r.t.max))} />],
            ]} />
            {ti === 0 && <div className="callout warm"><CheckCircle2 size={17} /><span><b>This week:</b> {weak.length ? weak.map((t) => `three 10-minute ${t.name.toLowerCase()} practice sets`).join(" and ") + ", sent in the app." : "keep going. Try one challenge question from the app each day."}</span></div>}
          </Box>
        );
      })}
    </Page>
  );
}

export function ParentAttendance({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  const [sent, setSent] = useState<string[]>([]);
  if (!kid) return null;
  const row = d.att[kid.id];
  const absent = d.days.map((day, i) => ({ day, m: row[i] })).filter((x) => x.m === "A").reverse();
  const explain = (day: string) => {
    mutate((x) => { x.requests.unshift({ id: uid(), kind: "Request", campusId: kid.campusId, from: c.myName, studentId: kid.id, subject: `Absence on ${nice(day)}`, text: `${kid.name.split(" ")[0]} was unwell.`, owner: staffOf(x, klass(x, kid.classId).teacherId).name, due: addDays(x.today, 2), status: "Open", replies: [] }); });
    setSent([...sent, day]);
  };
  return (
    <Page title="Attendance">
      <Kids kids={kids} value={kid.id} onChange={setId} />
      <div className="tiles"><Tile label="This month" value={`${attRate(d, [kid.id])}%`} /><Tile label="Absent days" value={absent.length} /><Tile label="Late days" value={row.split("").filter((m) => m === "L").length} /></div>
      <Box title="Last 20 school days"><Dots row={row} days={d.days} /></Box>
      <Box title="Absences">
        <div className="list">{absent.map((a) => <div key={a.day} className="item"><span className="grow"><b>{nice(a.day, { weekday: "long", day: "numeric", month: "long" })}</b></span>{sent.includes(a.day) ? <Tag t="Reason sent" tone="ok" /> : <Btn sm onClick={() => explain(a.day)}>Send a reason</Btn>}</div>)}</div>
        {!absent.length && <p className="empty">No absences. Well done!</p>}
      </Box>
    </Page>
  );
}

export function ParentHomework({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  if (!kid) return null;
  const list = d.homework.filter((h) => h.classId === kid.classId).sort((a, b) => b.due.localeCompare(a.due));
  return (
    <Page title="Homework">
      <Kids kids={kids} value={kid.id} onChange={setId} />
      <Box>
        <Table rows={list} rowKey={(h) => h.id} empty="No homework for Montessori. Try the home activity in today's report." cols={[
          ["Task", (h) => <span><b>{h.title}</b><br /><span className="tiny muted">{h.subject}</span></span>],
          ["Due", (h) => nice(h.due, { weekday: "short", day: "numeric", month: "short" })],
          ["Status", (h) => { const v = h.subs[kid.id]; return <Tag t={v === "done" ? "Done" : v === "late" ? "Late" : v === "missing" ? "Missing" : "Open"} />; }],
        ]} />
      </Box>
    </Page>
  );
}

export function ParentFees({ c }: { c: Ctx }) {
  const { d } = c;
  const kids = kidsOf(c);
  const [method, setMethod] = useState("Raast");
  const list = d.vouchers.filter((v) => kids.some((s) => s.id === v.studentId)).sort((a, b) => b.due.localeCompare(a.due));
  const open = list.filter((v) => v.paid < v.amount);
  return (
    <Page title="Fees" sub="Pay from your phone. A receipt arrives in the app at once.">
      {open.length > 0 && (
        <Box title={`To pay: ${rs(open.reduce((n, v) => n + v.amount, 0))}`}>
          <Fld label="Pay with"><select value={method} onChange={(e) => setMethod(e.target.value)}>{["Raast", "JazzCash", "Easypaisa", "Bank challan"].map((m) => <option key={m}>{m}</option>)}</select></Fld>
          <div className="list">{open.map((v) => { const s = kids.find((k) => k.id === v.studentId)!; return <div key={v.id} className="item"><span className="ic warn"><CreditCard size={16} /></span><span className="grow"><b>{s.name.split(" ")[0]}: {v.month}</b><small>{rs(v.amount)} · due {nice(v.due)}</small></span><Tag t={status(v, d.today)} /><Btn kind="pulse" sm onClick={() => payVoucher(v.id, method)}>Pay {rs(v.amount)}</Btn></div>; })}</div>
          <p className="tiny muted">Demo: no real payment is taken.</p>
        </Box>
      )}
      <Box title="All vouchers">
        <Table rows={list} rowKey={(v) => v.id} cols={[
          ["Child", (v) => kids.find((k) => k.id === v.studentId)!.name.split(" ")[0]], ["Month", (v) => v.month], ["Amount", (v) => rs(v.amount)],
          ["Status", (v) => <Tag t={status(v, d.today)} />], ["Receipt", (v) => v.paidOn ? `${nice(v.paidOn)} · ${v.method}` : ""],
        ]} />
      </Box>
    </Page>
  );
}

export function ParentRequests({ c }: { c: Ctx }) {
  const { d } = c;
  const kids = kidsOf(c);
  const mine = d.requests.filter((r) => r.studentId && kids.some((k) => k.id === r.studentId));
  const [f, setF] = useState({ kid: kids[0]?.id ?? "", kind: "Request" as "Request" | "Complaint", subject: "", text: "" });
  const send = () => {
    if (!f.subject.trim()) return;
    const s = kids.find((k) => k.id === f.kid)!;
    mutate((x) => { x.requests.unshift({ id: uid(), kind: f.kind, campusId: s.campusId, from: `Parent of ${s.name}`, studentId: s.id, subject: f.subject.trim(), text: f.text.trim(), owner: staffOf(x, x.campuses.find((cp) => cp.id === s.campusId)!.principal).name, due: addDays(x.today, 3), status: "Open", replies: [] }); });
    setF({ ...f, subject: "", text: "" });
  };
  return (
    <Page title="Requests" sub="Ask the school for something or raise a concern. You can see who owns it and when to expect an answer.">
      <Box title="New request">
        <div className="form">
          <Fld label="Child"><select value={f.kid} onChange={(e) => setF({ ...f, kid: e.target.value })}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></Fld>
          <Fld label="Type"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as "Request" | "Complaint" })}><option>Request</option><option>Complaint</option></select></Fld>
          <Fld label="Subject"><input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="e.g. Bus pick-up time" /></Fld>
        </div>
        <Fld label="Details"><textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Fld>
        <div className="acts"><Btn kind="ink" onClick={send}>Send to the school</Btn><span className="tiny muted">Answered within 3 school days.</span></div>
      </Box>
      <Box title="Your requests">
        <Table rows={mine} rowKey={(r) => r.id} empty="No requests yet." cols={[
          ["Subject", (r) => <span><b>{r.subject}</b>{r.replies.length > 0 && <><br /><span className="tiny muted">Reply: {r.replies[r.replies.length - 1].text}</span></>}</span>],
          ["Owner", (r) => r.owner], ["Expected by", (r) => nice(r.due)], ["Status", (r) => <Tag t={r.status} />],
        ]} />
      </Box>
    </Page>
  );
}

export function Meetings({ c }: { c: Ctx }) {
  const { d } = c;
  const parent = c.role === "parent";
  const kids = parent ? kidsOf(c) : [];
  const teacherIds = parent ? [...new Set(kids.map((k) => klass(d, k.classId).teacherId))] : [c.s.id];
  const slots = [1, 2, 3].flatMap((n) => ["12:15", "12:30", "12:45", "13:00"].map((t) => `${addDays(d.today, n)} ${t}`)).filter((s) => new Date(s.slice(0, 10)).getDay() % 6 !== 0);
  const mine = d.meetings.filter((m) => (parent ? m.parentId === c.s.id : m.staffId === c.s.id));
  const book = (staffId: string, slot: string) => mutate((x) => { x.meetings.push({ id: uid(), parentId: c.s.id, staffId, slot, status: "Booked" }); });
  return (
    <Page title="Meetings" sub={parent ? "Book a parent-teacher meeting. The teacher gets a short summary of your child before you meet." : "Parent meetings booked with you."}>
      <Box title="Booked">
        <div className="list">{mine.map((m) => <div key={m.id} className="item"><span className="ic ok"><CalendarCheck size={16} /></span><span className="grow"><b>{nice(m.slot.slice(0, 10), { weekday: "long", day: "numeric", month: "short" })} at {m.slot.slice(11)}</b><small>{parent ? staffOf(d, m.staffId).name : d.parents.find((p) => p.id === m.parentId)!.name}</small></span><Tag t={m.status} /></div>)}</div>
        {!mine.length && <p className="empty">Nothing booked.</p>}
      </Box>
      {parent && teacherIds.map((tid) => (
        <Box key={tid} title={`Free slots with ${staffOf(d, tid).name}`}>
          <div className="acts">{slots.map((s) => { const taken = d.meetings.some((m) => m.staffId === tid && m.slot === s); return <Btn key={s} sm kind={taken ? "line" : "ink"} disabled={taken} onClick={() => book(tid, s)}>{nice(s.slice(0, 10), { weekday: "short", day: "numeric" })} {s.slice(11)}</Btn>; })}</div>
        </Box>
      ))}
      {!parent && <Link className="b-btn line" style={{ justifySelf: "start" }} href="/app/messages">Messages</Link>}
    </Page>
  );
}
