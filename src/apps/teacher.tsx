"use client";
import Link from "next/link";
import { useState } from "react";
import { BellRing, BookOpenCheck, CheckCircle2, ClipboardCheck, FileScan, MessageSquare, Send } from "lucide-react";
import { addDays, checkHomework, klass, markAttendance, todaySlots, mutate, nice, recordLesson, sendReports, todayMark, uid, type Lesson, type Mark } from "@/lib/data";
import { Box, Btn, Fld, Page, Table, Tag, Who } from "./kit";
import { flagsFor, type Ctx } from "./scope";

function Attendance({ c, classId }: { c: Ctx; classId: string }) {
  const { d } = c;
  const kids = d.students.filter((s) => s.classId === classId);
  const done = kids.every((s) => todayMark(d, s.id) !== "?");
  const [edit, setEdit] = useState(false);
  const [m, setM] = useState<Record<string, Mark>>(() => Object.fromEntries(kids.map((s) => [s.id, todayMark(d, s.id) === "?" ? "P" : todayMark(d, s.id)])));
  const counts = { P: 0, L: 0, A: 0 } as Record<string, number>;
  kids.forEach((s) => (counts[done && !edit ? todayMark(d, s.id) : m[s.id]] += 1));
  if (done && !edit) return (
    <Box title="1. Attendance" action={<Btn sm onClick={() => setEdit(true)}>Edit</Btn>}>
      <div className="callout"><CheckCircle2 size={17} /><span>Marked: {counts.P} present, {counts.L} late, {counts.A} absent. Parents of absent and late children were told in the app.</span></div>
    </Box>
  );
  return (
    <Box title="1. Attendance" action={<span className="acts"><Btn sm onClick={() => setM(Object.fromEntries(kids.map((s) => [s.id, "P"])))}>All present</Btn><Btn sm kind="ink" onClick={() => { markAttendance(classId, m, c.myName); setEdit(false); }}>Save attendance</Btn></span>}>
      <Table rows={kids} rowKey={(s) => s.id} cols={[
        ["Child", (s) => <Who name={s.name} sub={`Roll ${s.roll}`} />],
        ["Last 5 days", (s) => <span className="dots">{d.att[s.id].slice(-6, -1).split("").map((x, i) => <i key={i} className={x} />)}</span>],
        ["Today", (s) => <div className="seg">{(["P", "L", "A"] as Mark[]).map((x) => <button key={x} className={m[s.id] === x ? `on ${x}` : ""} onClick={() => setM({ ...m, [s.id]: x })}>{x === "P" ? "Present" : x === "L" ? "Late" : "Absent"}</button>)}</div>],
      ]} />
      <p className="tiny muted">{counts.P} present · {counts.L} late · {counts.A} absent. A third absence in a row raises a flag for you automatically.</p>
    </Box>
  );
}

function LessonRecord({ c, l }: { c: Ctx; l: Lesson }) {
  const kids = c.d.students.filter((s) => s.classId === l.classId);
  const [ev, setEv] = useState<Lesson["evidence"]>(() => Object.keys(l.evidence).length ? l.evidence : Object.fromEntries(kids.map((s) => [s.id, "yes"])));
  const [open, setOpen] = useState(false);
  const counts = { yes: 0, partly: 0, no: 0 } as Record<string, number>;
  kids.forEach((s) => (counts[ev[s.id] ?? "yes"] += 1));
  return (
    <div className="item" style={{ display: "grid", gap: 10 }}>
      <div className="acts" style={{ justifyContent: "space-between" }}>
        <span><b>{l.subject}: {l.topic}</b><small>Objectives: {l.objectives.join("; ")}</small></span>
        {l.status === "taught" ? <Tag t="Taught" /> : <Tag t="Planned" />}
      </div>
      {l.status === "taught" && !open ? (
        <span className="small muted">{counts.yes} met the objectives · {counts.partly} partly · {counts.no} not yet. <button className="b" onClick={() => setOpen(true)}>Change</button></span>
      ) : !open ? (
        <div className="acts">
          <Btn kind="ink" onClick={() => recordLesson(l.id, Object.fromEntries(kids.map((s) => [s.id, "yes"])))}><BookOpenCheck size={16} /> Taught: everyone met the objectives</Btn>
          <Btn onClick={() => setOpen(true)}>Some children did not</Btn>
        </div>
      ) : (
        <>
          <p className="tiny muted">Everyone starts as met. Change only the children who did not, so the record takes a minute.</p>
          <Table rows={kids} rowKey={(s) => s.id} cols={[
            ["Child", (s) => s.name],
            ["Learning objective", (s) => <div className="seg">{(["yes", "partly", "no"] as const).map((x) => <button key={x} className={(ev[s.id] ?? "yes") === x ? `on ${x}` : ""} onClick={() => setEv({ ...ev, [s.id]: x })}>{x === "yes" ? "Met" : x === "partly" ? "Partly" : "Not yet"}</button>)}</div>],
          ]} />
          <div className="acts"><Btn kind="ink" onClick={() => { recordLesson(l.id, ev); setOpen(false); }}><BookOpenCheck size={16} /> Save lesson record</Btn></div>
        </>
      )}
    </div>
  );
}

export function TeacherToday({ c }: { c: Ctx }) {
  const { d } = c;
  const classId = c.classIds[0];
  const k = klass(d, classId);
  const lessons = d.lessons.filter((l) => l.classId === classId && l.date === d.today);
  const marked = d.students.filter((s) => s.classId === classId).every((s) => todayMark(d, s.id) !== "?");
  const taught = lessons.some((l) => l.status === "taught");
  const sent = d.reports.some((r) => r.date === d.today && d.students.find((s) => s.id === r.studentId)?.classId === classId);
  const test = d.assessments.find((a) => a.classId === classId && a.stage === "review");
  const left = test ? test.reviews.filter((r) => r.final === undefined).length : 0;
  const flags = flagsFor(c).filter((f) => f.status !== "Resolved" && f.status !== "Dismissed");
  const unread = d.threads.filter((t) => t.staffId === c.s.id && t.msgs[t.msgs.length - 1]?.from === "parent").length;
  const unchecked = d.homework.filter((h) => h.classId === classId && h.due < d.today && !h.checked);
  const cover = todaySlots(d, k.campusId).filter((s) => s.cover === c.s.id);
  return (
    <Page title={`Good morning, ${c.myName.split(" ")[0]}`} sub={`${k.name} · ${k.room} · ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`}>
      <nav className="steps" aria-label="Today's steps">
        {([["att", "Attendance", marked], ["lesson", "Lesson", taught], ["hw", "Homework", !unchecked.length], ["report", "Reports", sent]] as [string, string, boolean][]).map(([k, l, ok], i, all) => (
          <a key={k} href={`#${k}`} className={ok ? "done" : all.slice(0, i).every((x) => x[2]) ? "now" : ""}><i>{ok ? "✓" : i + 1}</i>{l}</a>
        ))}
      </nav>
      {d.nudges.some((n) => n.staffId === c.s.id && n.at === d.today) && (
        <div className="callout warm"><BellRing size={17} /><span className="grow"><b>From your principal today</b>
          <ul className="nudges">{d.nudges.filter((n) => n.staffId === c.s.id && n.at === d.today).map((n) => <li key={n.id}>{n.text}</li>)}</ul>
        </span></div>
      )}
      <div className="grid3">
        {test && <Link href={`/app/exams/${test.id}`} className="item"><span className="ic warn"><FileScan size={17} /></span><span className="grow"><b>{left ? `${left} answers need your check` : "Ready to release"}</b><small>{test.title}: the AI marked the rest</small></span></Link>}
        <Link href="/app/flags" className="item"><span className="ic bad"><ClipboardCheck size={17} /></span><span className="grow"><b>{flags.length} flags for your class</b><small>Attendance, homework and learning</small></span></Link>
        <Link href="/app/messages" className="item"><span className="ic"><MessageSquare size={17} /></span><span className="grow"><b>{unread} parent messages waiting</b><small>Reply from your phone</small></span></Link>
      </div>
      <div id="att"><Attendance key={String(marked)} c={c} classId={classId} /></div>
      <Box title={<span id="lesson">2. What was taught</span>}>
        <div className="list">{lessons.map((l) => <LessonRecord key={l.id + l.status} c={c} l={l} />)}</div>
      </Box>
      <Box title={<span id="hw">3. Homework</span>} action={<Link className="b-btn line sm" href="/app/homework">Set new homework</Link>}>
        {unchecked.length ? (
          <div className="list">{unchecked.map((h) => (
            <div key={h.id} className="item"><span className="grow"><b>{h.subject}: {h.title}</b><small>Due {nice(h.due)} · {Object.values(h.subs).filter((x) => x === "missing").length} missing</small></span><Btn sm kind="ink" onClick={() => checkHomework(h.id)}>Mark checked</Btn></div>
          ))}</div>
        ) : <div className="callout"><CheckCircle2 size={17} /><span>All homework past its due date is checked.</span></div>}
      </Box>
      <Box title={<span id="report">4. Daily reports to parents</span>}>
        {sent ? (
          <div className="callout"><CheckCircle2 size={17} /><span>Sent to {d.students.filter((s) => s.classId === classId).length} parents with a home activity each. Sign in as the parent to see Ayesha&apos;s report.</span></div>
        ) : (
          <>
            <p className="small muted">Each parent gets one short report: attendance, objectives met, tasks, a note and something to do at home. Built from what you saved above.</p>
            <div className="acts"><Btn kind="pulse" disabled={!marked || !taught} onClick={() => sendReports(classId, {})}><Send size={16} /> Send daily reports</Btn>{(!marked || !taught) && <span className="tiny muted">Save attendance and at least one lesson first.</span>}</div>
          </>
        )}
      </Box>
    </Page>
  );
}

export function HomeworkPage({ c }: { c: Ctx }) {
  const { d } = c;
  const classId = c.classIds[0];
  const list = d.homework.filter((h) => c.classIds.includes(h.classId)).sort((a, b) => b.due.localeCompare(a.due));
  const [f, setF] = useState({ subject: "Maths", title: "", due: addDays(d.today, 2) });
  const [open, setOpen] = useState<string | null>(null);
  const add = () => {
    if (!f.title.trim()) return;
    mutate((x) => {
      const subs = Object.fromEntries(x.students.filter((s) => s.classId === classId).map((s) => [s.id, "open" as const]));
      x.homework.unshift({ id: uid(), classId, subject: f.subject, title: f.title.trim(), set: x.today, due: f.due, subs });
      for (const s of x.students.filter((s) => s.classId === classId)) x.notices.unshift({ id: uid(), parentId: s.parentId, text: `New ${f.subject} homework: ${f.title.trim()}, due ${nice(f.due)}.`, at: x.today, kind: "Homework" });
    });
    setF({ ...f, title: "" });
  };
  const sh = list.find((h) => h.id === open);
  return (
    <Page title="Homework" sub={`${klass(d, classId).name}`}>
      <Box title="Set homework">
        <div className="form">
          <Fld label="Subject"><select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{["Maths", "English", "Urdu", "Science", "Social Studies"].map((s) => <option key={s}>{s}</option>)}</select></Fld>
          <Fld label="Task"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Fractions worksheet 5" /></Fld>
          <Fld label="Due"><input type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></Fld>
          <Btn kind="ink" onClick={add}>Set and tell parents</Btn>
        </div>
      </Box>
      <Box title="All homework">
        <Table rows={list} rowKey={(h) => h.id} cols={[
          ["Task", (h) => <button className="b" style={{ textAlign: "left" }} onClick={() => setOpen(open === h.id ? null : h.id)}>{h.title}<br /><span className="tiny muted">{h.subject}</span></button>],
          ["Due", (h) => nice(h.due)],
          ["Done", (h) => { const v = Object.values(h.subs); return `${v.filter((x) => x === "done" || x === "late").length} of ${v.length}`; }],
          ["Missing", (h) => { const n = Object.values(h.subs).filter((x) => x === "missing").length; return n ? <Tag t={`${n} missing`} tone="bad" /> : ""; }],
          ["Checked", (h) => h.due >= d.today ? <span className="tiny muted">After the due date</span> : h.checked ? <Tag t="Checked" tone="ok" /> : <Btn sm kind="ink" onClick={(e) => { e.stopPropagation(); checkHomework(h.id); }}>Mark checked</Btn>],
        ]} />
      </Box>
      {sh && (
        <Box title={sh.title} action={<Btn sm onClick={() => setOpen(null)}>Close</Btn>}>
          <Table rows={d.students.filter((s) => s.classId === sh.classId)} rowKey={(s) => s.id} cols={[
            ["Child", (s) => s.name],
            ["Status", (s) => <div className="seg">{(["done", "late", "missing", "open"] as const).map((x) => <button key={x} className={sh.subs[s.id] === x ? `on ${x === "done" ? "yes" : x === "late" ? "partly" : x === "missing" ? "no" : "x"}` : ""} onClick={() => mutate((y) => { y.homework.find((h) => h.id === sh.id)!.subs[s.id] = x; })}>{x[0].toUpperCase() + x.slice(1)}</button>)}</div>],
          ]} />
        </Box>
      )}
    </Page>
  );
}
