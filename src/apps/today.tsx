"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  AlertTriangle, ArrowLeft, Award, BellRing, CalendarCheck, Camera, Check, CheckCircle2, ClipboardPen, Eye, Gauge, Printer, RotateCcw, Save, Star, UserCheck, Users, Wand2,
} from "lucide-react";
import {
  AREAS, FEEDBACK_QS, KPIS, QS_PARTS, QUARTER, RULES, WEIGHTS, addDays, attRate, autoCover, campus, contribution, decide, decideLeave, feedbackFor, fmtKpi, giveFeedback,
  klass, kpiState, kpiValue, logClass, logParent, markStaff, mutate, nice, nudge, observe, openFlags, pct, saveSettings, staffOf, staffRate, staffToday, student, todayMark,
  todaySlots, uid, verifyClass, type Activity, type ClassLog, type Kpi, type Rules,
} from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tag, Tile, Who } from "./kit";
import { Kids, useKid } from "./parent";
import type { Ctx } from "./scope";

/* ---------- Shared bits ---------- */
type Item = { key: string; tone: "bad" | "warn" | "ok"; title: ReactNode; sub?: ReactNode; act?: ReactNode; body?: ReactNode };
function ActionList({ items, empty }: { items: Item[]; empty: string }) {
  if (!items.length) return <div className="today-clear"><CheckCircle2 size={22} /><b>{empty}</b></div>;
  return (
    <ul className="todo">
      {items.map((i) => (
        <li key={i.key} className={`todo-${i.tone}`}>
          <span className="todo-dot" aria-hidden />
          <div className="todo-main"><b>{i.title}</b>{i.sub && <small>{i.sub}</small>}{i.body}</div>
          {i.act && <div className="todo-act">{i.act}</div>}
        </li>
      ))}
    </ul>
  );
}
const Seg = <T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) => (
  <div className="seg">{options.map(([v, l]) => <button key={v} type="button" className={value === v ? `on ${v === "P" ? "P" : v === "A" ? "no" : v === "L" ? "partly" : "x"}` : ""} onClick={() => onChange(v)}>{l}</button>)}</div>
);
const Stars = ({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) => (
  <div className="stars" role="radiogroup" aria-label={label}>{[1, 2, 3, 4, 5].map((n) => (
    <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`} className={n <= value ? "on" : ""} onClick={() => onChange(n)}><Star size={20} /></button>
  ))}</div>
);

/* ---------- Principal and coordinator: today ---------- */
export function LeaderToday({ c }: { c: Ctx }) {
  const { d } = c;
  const principal = c.role === "principal";
  const cid = c.campusIds[0];
  const cp = campus(d, cid);
  const slots = todaySlots(d, cid);
  const gaps = slots.filter((s) => s.away && !s.cover);
  const away = d.staff.filter((t) => t.campusId === cid && d.leaves.some((l) => l.staffId === t.id && l.date === d.today && l.status === "Approved"));
  const teachers = d.staff.filter((t) => t.campusId === cid && (t.role === "teacher" || t.role === "montessori"));
  const notIn = teachers.filter((t) => staffToday(d, t.id) === "?");
  const cls = d.classes.filter((k) => k.campusId === cid && d.students.some((s) => s.classId === k.id && todayMark(d, s.id) === "?"));
  const mine = openFlags(d).filter((f) => f.campusId === cid && f.cat !== "Wellbeing" && !f.rule?.startsWith("gap:") && (f.owner === c.myName || (principal && f.escalated))).sort((a, b) => a.due.localeCompare(b.due));
  const logs = d.classLogs.filter((x) => !x.verified && d.staff.find((t) => t.id === x.staffId)?.campusId === cid);
  const leaves = principal ? d.leaves.filter((l) => l.status === "Requested" && staffOf(d, l.staffId).campusId === cid) : [];
  const studs = d.students.filter((s) => s.campusId === cid).map((s) => s.id).filter((id) => todayMark(d, id) !== "?");
  const [more, setMore] = useState(false);

  const items: Item[] = [];
  if (gaps.length) items.push({ key: "gaps", tone: "bad", title: `${gaps.length} periods have no teacher`, sub: `${away.map((t) => t.name).join(", ")} on leave. EduPulse picks the free teacher with the lightest day.`, act: <><Btn kind="pulse" sm onClick={() => autoCover(cid, c.myName)}><Wand2 size={14} /> Assign cover</Btn><Link className="b-btn line sm" href="/app/timetable">See timetable</Link></> });
  for (const l of leaves) items.push({ key: l.id, tone: "warn", title: `${staffOf(d, l.staffId).name} asks for leave on ${nice(l.date, { weekday: "short", day: "numeric", month: "short" })}`, sub: l.reason, act: <><Btn kind="ok" sm onClick={() => decideLeave(l.id, "Approved")}>Approve</Btn><Btn sm onClick={() => decideLeave(l.id, "Declined")}>Decline</Btn></> });
  if (notIn.length) items.push({ key: "staffatt", tone: "warn", title: `${notIn.length} teachers not marked in yet`, sub: "Mark who is here. Leave is filled in on its own.", body: <div className="todo-rows">{notIn.map((t) => <div key={t.id}><span>{t.name}</span><Seg value={"?" as "P" | "L" | "A" | "?"} options={[["P", "In"], ["L", "Late"], ["A", "Absent"]]} onChange={(v) => markStaff(t.id, v as "P" | "L" | "A")} /></div>)}</div> });
  for (const k of cls) { const t = staffOf(d, k.teacherId); const sent = d.nudges.some((n) => n.staffId === t.id && n.at === d.today && n.text.includes("attendance")); items.push({ key: `att-${k.id}`, tone: "warn", title: `${k.name}: attendance not marked`, sub: `Owner ${t.name}${d.staff.some((x) => x.role === "coordinator" && x.campusId === cid) ? ", then the coordinator, then you" : ""}`, act: sent ? <Tag t="Reminded" tone="info" /> : <Btn sm onClick={() => nudge(t.id, c.myName, `Please mark ${k.name} attendance now.`)}><BellRing size={14} /> Remind</Btn> }); }
  for (const x of logs) { const t = staffOf(d, x.staffId); items.push({ key: x.id, tone: "warn", title: `${t.name} logged ${x.kind === "Extra class" ? "an extra class" : "a remedial class"}`, sub: `${klass(d, x.classId).name} · ${nice(x.date)} · ${x.minutes} min · ${x.students} children · ${x.topic}`, act: <><Btn kind="ok" sm onClick={() => verifyClass(x.id, c.myName, true)}><Check size={14} /> Verify</Btn><Btn sm onClick={() => verifyClass(x.id, c.myName, false)}>Reject</Btn></> }); }
  /* Missing homework waits for one decision per child, so those children share one item */
  const decideNow = mine.filter((f) => principal && f.cat === "Homework" && f.studentId && f.status !== "Action planned");
  if (decideNow.length) items.push({
    key: "homework", tone: decideNow.some((f) => f.due < d.today) ? "bad" : "warn",
    title: `${decideNow.length} ${decideNow.length === 1 ? "child has" : "children have"} missed homework ${d.rules.hwMiss} or more times in a row`,
    sub: "Decide for each child. The parent is told when you choose a call or counselling.",
    body: <div className="todo-rows">{decideNow.map((f) => {
      const s = student(d, f.studentId!)!;
      const t = staffOf(d, klass(d, s.classId).teacherId);
      const first = s.name.split(" ")[0];
      return (
        <div key={f.id}>
          <span><Link href={`/app/flags/${f.id}`}><b>{s.name}</b></Link> <small className="muted">{klass(d, s.classId).name} · {f.evidence.length} missed</small></span>
          <span className="acts">
            <Btn sm onClick={() => decide(f.id, c.myName, `Teacher to follow up on ${first}'s missing homework`, t.name)}>Teacher</Btn>
            <Btn sm onClick={() => decide(f.id, c.myName, `Principal to call the parents about ${first}'s homework`, c.myName, `The principal will call you about ${first}'s missing homework this week.`)}>Call parents</Btn>
            <Btn sm onClick={() => decide(f.id, c.myName, `Counselling session for ${first}`, "Dr Rabia Naqvi", `We have arranged a short counselling session for ${first}.`)}>Counselling</Btn>
          </span>
        </div>
      );
    })}</div>,
  });
  const flagItems: Item[] = mine.filter((f) => !decideNow.includes(f)).map((f) => ({
    key: f.id, tone: f.due < d.today || f.escalated ? "bad" : "warn",
    title: <>{f.title}{f.escalated && <Tag t="Escalated" tone="bad" />}</>,
    sub: `${f.cat} · ${f.action ?? f.evidence[0]} · due ${f.due < d.today ? `${nice(f.due)} (late)` : nice(f.due)}`,
    act: <Link className="b-btn line sm" href={`/app/flags/${f.id}`}>Open</Link>,
  }));
  const shown = more ? flagItems : flagItems.slice(0, 6);
  const total = items.length + flagItems.length;
  return (
    <Page title={`Aaj, ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`} sub={`${cp.name}. Everything that needs you today, in one list. Each item clears itself once it is done.`}>
      <div className="strip">
        <div><small>Children present</small><b>{studs.length ? `${attRate(d, studs, true)}%` : "—"}</b></div>
        <div><small>Teachers in</small><b>{teachers.filter((t) => ["P", "L"].includes(staffToday(d, t.id))).length} of {teachers.length}</b></div>
        <div><small>Periods covered</small><b className={gaps.length ? "bad-t" : "ok-t"}>{pct(slots.filter((s) => s.teacherId && s.teaching).length, slots.filter((s) => s.teacherId).length)}%</b></div>
        <div><small>To do</small><b>{total}</b></div>
      </div>
      <Box title="Needs you now">
        <ActionList items={[...items, ...shown]} empty="All clear. Nothing needs you right now." />
        {flagItems.length > 6 && <button className="b-btn line sm" onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show ${flagItems.length - 6} more`}</button>}
      </Box>
      <Box title="Record something">
        <div className="quick">
          <Link href="/app/parent-log" className="quick-b"><Users size={20} /><b>Parent meeting or visit</b><small>Counts toward parent services</small></Link>
          <Link href="/app/records#observe" className="quick-b"><Eye size={20} /><b>Observe a class</b><small>Classroom management and conduct</small></Link>
          <Link href="/app/records" className="quick-b"><UserCheck size={20} /><b>Teacher attendance</b><small>Today and this month</small></Link>
          <Link href="/app/reports/daily" className="quick-b"><ClipboardPen size={20} /><b>Today&apos;s report</b><small>Print or send</small></Link>
        </div>
      </Box>
    </Page>
  );
}
export const leaderCount = (c: Ctx) => {
  const { d } = c;
  const cid = c.campusIds[0];
  return todaySlots(d, cid).filter((s) => s.away && !s.cover).length ? 1 : 0;
};

/* ---------- Head office overview ---------- */
export function KpiCards({ c, ids }: { c: Ctx; ids: string[] }) {
  const { d } = c;
  return (
    <div className="area-grid">
      {AREAS.map((a) => {
        const ks = d.kpis.filter((k) => k.area === a);
        const st = ks.map((k) => kpiState(k, kpiValue(d, k.key, ids)));
        const worst = st.includes("bad") ? "bad" : st.includes("warn") ? "warn" : "ok";
        return (
          <section key={a} className={`area area-${worst}`}>
            <h3>{a}</h3>
            {ks.map((k) => { const v = kpiValue(d, k.key, ids); const s = kpiState(k, v); return (
              <div key={k.key} className="area-k" title={`${k.formula}. Target ${fmtKpi(k, k.target)}, alert at ${fmtKpi(k, k.alert)}. Owner: ${k.owner}, ${k.freq.toLowerCase()}.`}>
                <span className={`dot ${s}`} /><span className="grow">{k.name}</span><b>{fmtKpi(k, v)}</b><small>/ {fmtKpi(k, k.target)}</small>
              </div>
            ); })}
          </section>
        );
      })}
    </div>
  );
}
export function KpiTable({ c, ids }: { c: Ctx; ids: string[] }) {
  const { d } = c;
  return (
    <div className="tbl"><table>
      <thead><tr><th>KPI</th><th>Target</th>{ids.map((id) => <th key={id}>{campus(d, id).name}</th>)}<th>Owner</th></tr></thead>
      <tbody>{d.kpis.map((k) => (
        <tr key={k.key}>
          <td><b>{k.name}</b><br /><span className="tiny muted">{k.area} · {k.freq}</span></td>
          <td>{fmtKpi(k, k.target)}</td>
          {ids.map((id) => { const v = kpiValue(d, k.key, [id]); const s = kpiState(k, v); return <td key={id} className={s === "bad" ? "cell-bad" : s === "warn" ? "cell-warn" : "cell-ok"}><b>{fmtKpi(k, v)}</b></td>; })}
          <td className="small">{k.owner}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

export function OfficeOverview({ c }: { c: Ctx }) {
  const { d } = c;
  const ids = c.campusIds;
  const up = openFlags(d).filter((f) => ids.includes(f.campusId) && f.cat !== "Wellbeing" && (f.escalated || f.owner === c.myName)).sort((a, b) => a.due.localeCompare(b.due));
  const red = (id: string) => d.kpis.filter((k) => kpiState(k, kpiValue(d, k.key, [id])) === "bad").length;
  const ranked = [...ids].sort((a, b) => red(a) - red(b));
  const flagged = openFlags(d).filter((f) => ids.includes(f.campusId) && f.studentId && f.cat !== "Wellbeing");
  return (
    <Page title={`Good morning, ${c.myName.split(" ")[0]}`} sub={`${ids.length} campuses · ${d.students.length} students · every number below comes from school records. Hover a KPI to see how it is worked out.`}>
      <div className="five">
        <div><small>What is happening in each branch?</small><b>{campus(d, ranked[0]).name} leads; {campus(d, ranked[ranked.length - 1]).name} has {red(ranked[ranked.length - 1])} KPIs in the red.</b><Link href="/app/kpi">Branch comparison</Link></div>
        <div><small>Which students need attention?</small><b>{new Set(flagged.map((f) => f.studentId)).size} children have an open red flag.</b><Link href="/app/flags">See them</Link></div>
        <div><small>Which teachers need support?</small><b>Average quality score {kpiValue(d, "qs", ids)}; {kpiValue(d, "pending", ids)}% of teachers have pending tasks.</b><Link href="/app/performance">Performance</Link></div>
        <div><small>How well are parents heard?</small><b>{kpiValue(d, "rating", ids)} out of 5, resolved in {kpiValue(d, "resolve", ids)} days.</b><Link href="/app/parent-services">Parent services</Link></div>
        <div><small>What action is needed?</small><b>{up.length} items escalated or waiting for you.</b><a href="#escalated">See below</a></div>
      </div>
      <KpiCards c={c} ids={ids} />
      <Box title={<span id="escalated">Waiting for head office ({up.length})</span>} action={<span className="tiny muted">Flags more than {d.rules.escalateDays} days past their date move up here</span>}>
        <ActionList empty="Nothing escalated. Campuses are on top of their flags." items={up.slice(0, 10).map((f) => ({
          key: f.id, tone: "bad", title: <>{f.title} <Tag t={campus(d, f.campusId).name} tone="plain" /></>, sub: `Responsible ${f.owner} · ${f.action ?? "Review the evidence"} · due ${nice(f.due)}`,
          act: <Link className="b-btn line sm" href={`/app/flags/${f.id}`}>Open</Link>,
        }))} />
      </Box>
    </Page>
  );
}

/* ---------- Teacher records: attendance, extra classes, observations, syllabus ---------- */
export function Records({ c }: { c: Ctx }) {
  const { d } = c;
  const [cid, setCid] = useState(c.campusIds[0]);
  const teachers = d.staff.filter((t) => t.campusId === cid && (t.role === "teacher" || t.role === "montessori"));
  const pend = d.classLogs.filter((x) => !x.verified && teachers.some((t) => t.id === x.staffId));
  const done = d.classLogs.filter((x) => x.verified && teachers.some((t) => t.id === x.staffId)).slice(0, 8);
  const [o, setO] = useState({ staffId: teachers[0]?.id ?? "", management: 4, engagement: 4, conduct: 4, note: "" });
  const [saved, setSaved] = useState(false);
  const obs = d.observations.filter((x) => teachers.some((t) => t.id === x.staffId)).slice(0, 8);
  return (
    <Page title="Teacher records" sub="The records behind the teacher KPIs. Nothing here is a manual rating of a person except classroom observation, which is recorded with notes."
      actions={c.campusIds.length > 1 ? <select className="sel" value={cid} onChange={(e) => setCid(e.target.value)}>{c.campusIds.map((id) => <option key={id} value={id}>{campus(d, id).name}</option>)}</select> : undefined}>
      <Box title="Teacher attendance">
        <Table rows={teachers} rowKey={(t) => t.id} cols={[
          ["Teacher", (t) => <Who name={t.name} sub={t.title} />],
          ["Today", (t) => { const m = staffToday(d, t.id); return m === "V" ? <Tag t="On leave" tone="info" /> : <Seg value={m as "P" | "L" | "A" | "?"} options={[["P", "In"], ["L", "Late"], ["A", "Absent"]]} onChange={(v) => markStaff(t.id, v as "P" | "L" | "A")} />; }],
          ["This month", (t) => <span className="acts"><Bar p={staffRate(d, t.id)} /> {staffRate(d, t.id)}%</span>],
          ["Late days", (t) => (d.staffAtt[t.id] ?? "").split("").filter((x) => x === "L").length],
        ]} />
      </Box>
      <Box title={`Extra and remedial classes${pend.length ? `: ${pend.length} to verify` : ""}`}>
        {pend.length > 0 && <ActionList empty="" items={pend.map((x) => ({ key: x.id, tone: "warn", title: `${staffOf(d, x.staffId).name}: ${x.kind}`, sub: `${klass(d, x.classId).name} · ${nice(x.date)} · ${x.minutes} min · ${x.students} children · ${x.topic}`, act: <><Btn kind="ok" sm onClick={() => verifyClass(x.id, c.myName, true)}>Verify</Btn><Btn sm onClick={() => verifyClass(x.id, c.myName, false)}>Reject</Btn></> }))} />}
        <Table rows={done} rowKey={(x) => x.id} empty="None verified yet." cols={[["Teacher", (x) => staffOf(d, x.staffId).name], ["Class", (x) => x.kind], ["Date", (x) => nice(x.date)], ["Children", (x) => x.students], ["Topic", (x) => x.topic], ["Verified by", (x) => x.by ?? ""]]} />
      </Box>
      <Box title={<span id="observe">Observe a class</span>}>
        <div className="form">
          <Fld label="Teacher"><select value={o.staffId} onChange={(e) => setO({ ...o, staffId: e.target.value })}>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Fld>
        </div>
        <div className="obs">
          <div><span>Classroom management</span><Stars label="Classroom management" value={o.management} onChange={(n) => setO({ ...o, management: n })} /></div>
          <div><span>Student engagement</span><Stars label="Student engagement" value={o.engagement} onChange={(n) => setO({ ...o, engagement: n })} /></div>
          <div><span>Professional conduct</span><Stars label="Professional conduct" value={o.conduct} onChange={(n) => setO({ ...o, conduct: n })} /></div>
        </div>
        <Fld label="What you saw (required)"><textarea value={o.note} onChange={(e) => setO({ ...o, note: e.target.value })} placeholder="e.g. Clear routines; group work well managed; two pupils off task at the back." /></Fld>
        <div className="acts"><Btn kind="ink" onClick={() => { if (!o.note.trim()) return alert("Write what you saw, so the score has evidence."); observe({ staffId: o.staffId, by: c.myName, date: d.today, management: o.management, engagement: o.engagement, conduct: o.conduct, note: o.note.trim() }); setO({ ...o, note: "" }); setSaved(true); }}><Save size={15} /> Save observation</Btn>{saved && <span className="small ok-t">Saved. It counts in the quality score now.</span>}</div>
        <Table rows={obs} rowKey={(x) => x.id} cols={[["Teacher", (x) => staffOf(d, x.staffId).name], ["Date", (x) => nice(x.date)], ["Management", (x) => `${x.management}/5`], ["Engagement", (x) => `${x.engagement}/5`], ["Conduct", (x) => `${x.conduct}/5`], ["Notes", (x) => <span className="tiny">{x.note}</span>]]} />
      </Box>
      <Box title="Syllabus covered">
        <Table rows={teachers.filter((t) => d.syllabus[t.id])} rowKey={(t) => t.id} cols={[
          ["Teacher", (t) => t.name], ["Topics planned to date", (t) => d.syllabus[t.id].planned], ["Taught", (t) => d.syllabus[t.id].covered],
          ["", (t) => { const p = pct(d.syllabus[t.id].covered, d.syllabus[t.id].planned); return <span className="acts"><Bar p={p} /> {p}%</span>; }],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- Parent meetings and visits ---------- */
export function ParentLogPage({ c }: { c: Ctx }) {
  const { d } = c;
  const teacher = c.role === "teacher" || c.role === "montessori";
  const cid = c.campusIds[0];
  const staff = d.staff.filter((t) => t.campusId === cid && (t.role === "teacher" || t.role === "montessori"));
  const [m, setM] = useState({ staffId: teacher ? c.s.id : staff[0]?.id ?? "", who: "", note: "" });
  const [v, setV] = useState({ who: "", note: "Admission enquiry" });
  const [ok, setOk] = useState("");
  const month = d.parentLogs.filter((x) => c.campusIds.includes(x.campusId) && x.date.slice(0, 7) === d.today.slice(0, 7) && (!teacher || x.staffId === c.s.id));
  return (
    <Page title="Parent meetings and visits" sub="Log each meeting and visit as it happens. The parent services numbers count these records.">
      <div className="tiles">
        <Tile label="Meetings this month" value={month.filter((x) => x.kind === "Parent-teacher meeting").length} />
        {!teacher && <Tile label="School visits this month" value={month.filter((x) => x.kind === "School visit").length} />}
      </div>
      <div className="grid2">
        <Box title="Log a parent-teacher meeting">
          {!teacher && <Fld label="Teacher"><select value={m.staffId} onChange={(e) => setM({ ...m, staffId: e.target.value })}>{staff.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Fld>}
          <Fld label="Parent"><input value={m.who} onChange={(e) => setM({ ...m, who: e.target.value })} placeholder="e.g. Mrs Sadia Butt" /></Fld>
          <Fld label="What was agreed"><textarea value={m.note} onChange={(e) => setM({ ...m, note: e.target.value })} /></Fld>
          <Btn kind="ink" onClick={() => { if (!m.who.trim()) return; logParent({ campusId: cid, kind: "Parent-teacher meeting", date: d.today, staffId: m.staffId, who: m.who.trim(), note: m.note.trim() || "Meeting held." }); setM({ ...m, who: "", note: "" }); setOk("Meeting logged."); }}><CalendarCheck size={15} /> Log meeting</Btn>
        </Box>
        {!teacher && (
          <Box title="Log a school visit">
            <Fld label="Visitor"><input value={v.who} onChange={(e) => setV({ ...v, who: e.target.value })} placeholder="e.g. Mr Kamran Malik" /></Fld>
            <Fld label="Purpose"><select value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })}>{["Admission enquiry", "Fee query", "Met the class teacher", "Collected report card", "Complaint", "Other"].map((x) => <option key={x}>{x}</option>)}</select></Fld>
            <Btn kind="ink" onClick={() => { if (!v.who.trim()) return; logParent({ campusId: cid, kind: "School visit", date: d.today, who: v.who.trim(), note: v.note }); setV({ ...v, who: "" }); setOk("Visit logged."); }}>Log visit</Btn>
          </Box>
        )}
      </div>
      {ok && <p className="small ok-t">{ok}</p>}
      <Box title="This month">
        <Table rows={month.slice(0, 20)} rowKey={(x) => x.id} cols={[["Date", (x) => nice(x.date)], ["Type", (x) => x.kind], ["Who", (x) => x.who], ["Teacher", (x) => (x.staffId ? staffOf(d, x.staffId).name : "")], ["Note", (x) => <span className="tiny">{x.note}</span>]]} />
      </Box>
    </Page>
  );
}

/* ---------- Teacher: extra and remedial classes ---------- */
export function MyClasses({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const k = d.classes.find((x) => x.teacherId === me.id)!;
  const [f, setF] = useState({ kind: "Remedial class" as ClassLog["kind"], date: d.today, minutes: 30, students: 4, topic: "" });
  const mine = d.classLogs.filter((x) => x.staffId === me.id);
  const cb = contribution(d, me);
  return (
    <Page title="Extra and remedial classes" sub="Log each one. Your principal verifies it, and it counts in your annual contribution record.">
      <div className="tiles"><Tile label="Extra classes this year" value={cb.extra} note={`${cb.extraHours} hours`} /><Tile label="Remedial classes" value={cb.remedial} note={`${cb.supported} children supported`} /><Tile label="Waiting to be verified" value={mine.filter((x) => !x.verified).length} /></div>
      <Box title="Log a class">
        <div className="form">
          <Fld label="Type"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as ClassLog["kind"] })}><option>Remedial class</option><option>Extra class</option></select></Fld>
          <Fld label="Date"><input type="date" max={d.today} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Fld>
          <Fld label="Minutes"><input inputMode="numeric" value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Fld>
          <Fld label="Children"><input inputMode="numeric" value={f.students} onChange={(e) => setF({ ...f, students: Number(e.target.value.replace(/\D/g, "")) || 0 })} /></Fld>
          <Fld label="Topic"><input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} placeholder="e.g. Fractions catch-up" /></Fld>
          <Btn kind="ink" onClick={() => { if (!f.topic.trim()) return; logClass({ staffId: me.id, kind: f.kind, classId: k.id, date: f.date, minutes: f.minutes, students: f.students, topic: f.topic.trim() }); setF({ ...f, topic: "" }); }}>Send to principal</Btn>
        </div>
      </Box>
      <Box title="Your log">
        <Table rows={mine.slice(0, 15)} rowKey={(x) => x.id} cols={[["Date", (x) => nice(x.date)], ["Type", (x) => x.kind], ["Children", (x) => x.students], ["Topic", (x) => x.topic], ["Status", (x) => x.verified ? <Tag t="Verified" tone="ok" /> : <Tag t="Waiting" tone="warn" />]]} />
      </Box>
    </Page>
  );
}

/* ---------- Teacher: post a class activity ---------- */
async function shrink(file: File) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 720 / bmp.width);
  const cv = document.createElement("canvas");
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.72);
}
export function ClassActivities({ c }: { c: Ctx }) {
  const { d } = c;
  const k = d.classes.find((x) => x.teacherId === c.s.id)!;
  const kids = d.students.filter((s) => s.classId === k.id);
  const [f, setF] = useState({ kind: "Class activity" as Activity["kind"], title: "", text: "", photo: "", winners: [] as string[] });
  const list = d.activities.filter((a) => a.classId === k.id).sort((a, b) => b.date.localeCompare(a.date));
  const post = () => {
    if (!f.title.trim()) return;
    mutate((x) => {
      x.activities.unshift({ id: uid(), classId: k.id, date: x.today, kind: f.kind, title: f.title.trim(), text: f.text.trim(), by: c.myName, studentIds: f.kind === "Achievement" ? f.winners : undefined, photo: f.photo || undefined });
      for (const s of kids) x.notices.unshift({ id: uid(), parentId: s.parentId, text: `New in ${k.name}: ${f.title.trim()}`, at: x.today, kind: "Activity" });
    });
    setF({ kind: "Class activity", title: "", text: "", photo: "", winners: [] });
  };
  return (
    <Page title="Class activities" sub="Share what the class did. Parents see it in their app straight away.">
      <Box title="Post an activity">
        <div className="form">
          <Fld label="Type"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as Activity["kind"] })}>{["Class activity", "Project", "Competition", "Achievement", "Event"].map((x) => <option key={x}>{x}</option>)}</select></Fld>
          <Fld label="Title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Fraction pizza in Maths" /></Fld>
        </div>
        <Fld label="What happened"><textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Fld>
        {f.kind === "Achievement" && <Fld label="Who achieved it"><div className="chips">{kids.map((s) => <button type="button" key={s.id} className={f.winners.includes(s.id) ? "on" : ""} onClick={() => setF({ ...f, winners: f.winners.includes(s.id) ? f.winners.filter((x) => x !== s.id) : [...f.winners, s.id] })}>{s.name}</button>)}</div></Fld>}
        <div className="acts">
          <label className="b-btn line"><Camera size={15} /> {f.photo ? "Change photo" : "Add a photo"}<input type="file" accept="image/*" hidden onChange={async (e) => { const file = e.target.files?.[0]; if (file) setF({ ...f, photo: await shrink(file) }); }} /></label>
          {f.photo && <img src={f.photo} alt="" className="act-thumb" />}
          <Btn kind="pulse" onClick={post}>Share with parents</Btn>
        </div>
      </Box>
      <Box title="Posted">
        <ul className="feed">{list.map((a) => <li key={a.id}><span className="feed-ic k-class"><Award size={18} /></span><div><b>{a.title}</b><p>{a.text}</p>{a.photo && <img className="act-photo" src={a.photo} alt="" />}<small className="muted">{a.kind} · {nice(a.date)}</small></div></li>)}</ul>
      </Box>
    </Page>
  );
}

/* ---------- Parent: quarterly feedback ---------- */
export function FeedbackPage({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  const [ans, setAns] = useState<number[]>([0, 0, 0, 0, 0]);
  if (!kid) return null;
  const t = staffOf(d, klass(d, kid.classId).teacherId);
  const first = kid.name.split(" ")[0];
  const from = `${c.s.id}:${kid.id}`;
  const done = d.feedbackEntries.some((f) => f.staffId === t.id && f.quarter === QUARTER && f.from === from);
  return (
    <Page title={`${QUARTER} feedback`} sub="Once a quarter, ask your child these five questions about the class teacher. Answers are anonymous; the teacher sees only the class average.">
      <Kids kids={kids} value={kid.id} onChange={(id) => { setId(id); setAns([0, 0, 0, 0, 0]); }} />
      {done ? <div className="callout"><CheckCircle2 size={17} /><span>Thank you. {first}&apos;s answers for {t.name} are in for {QUARTER}.</span></div> : (
        <Box title={`Ask ${first} about ${t.name}`}>
          <div className="obs">{FEEDBACK_QS.map((q, i) => <div key={q}><span>{q}</span><Stars label={q} value={ans[i]} onChange={(n) => setAns(ans.map((x, j) => (j === i ? n : x)))} /></div>)}</div>
          <Btn kind="pulse" disabled={ans.some((x) => !x)} onClick={() => { giveFeedback(t.id, ans, from); setAns([0, 0, 0, 0, 0]); }}>Send anonymously</Btn>
        </Box>
      )}
    </Page>
  );
}

/* ---------- Certificate ---------- */
export function Certificate({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const [ref, sid] = id.split("~");
  const s = student(d, sid);
  const a = d.activities.find((x) => x.id === ref);
  const comp = d.competitions.find((x) => x.id === ref);
  if (!s || (!a && !comp) || !c.studentIds.has(s.id)) return <Page title="Certificate not found"><Link className="b-btn line" href="/app/activities"><ArrowLeft size={16} /> Activities</Link></Page>;
  const what = a ? a.title : `${comp!.name}: ${comp!.results.find((r) => r.studentId === s.id)?.result ?? "Participation"}`;
  return (
    <Page title="Certificate" actions={<span className="acts"><Link className="b-btn line" href="/app/activities"><ArrowLeft size={16} /> Back</Link><Btn onClick={() => window.print()}><Printer size={15} /> Print or save as PDF</Btn></span>}>
      <div className="cert">
        <small>{campus(d, s.campusId).name} · {campus(d, s.campusId).city}</small>
        <h2>Certificate of Achievement</h2>
        <p>This is awarded to</p>
        <h3>{s.name}</h3>
        <p>of {klass(d, s.classId).name}, for</p>
        <b>{what}</b>
        <div className="cert-f"><span>{nice(a?.date ?? d.today, { day: "numeric", month: "long", year: "numeric" })}</span><span>{staffOf(d, campus(d, s.campusId).principal).name}<br /><small>Principal</small></span></div>
      </div>
    </Page>
  );
}

/* ---------- Settings: KPIs, alert rules, score weights ---------- */
const RULE_TEXT: [keyof Rules, string, string][] = [
  ["hwMiss", "Missing homework in a row before a red flag", "goes to the principal, and the parent is told"],
  ["absRun", "Days absent in a row before a red flag", "goes to the class teacher"],
  ["checkDays", "Days to check homework after it is due", "after that it goes to the principal"],
  ["queryDays", "Days to answer a parent query", "after that it goes to the principal"],
  ["declinePts", "Drop in a child's results (percentage points)", "goes to the class teacher for a plan"],
  ["pendingMax", "Pending tasks per teacher before a red flag", "goes to the principal"],
  ["lowFill", "Seats filled (%) below which a campus is flagged", "goes to head office"],
  ["lowRating", "Parent satisfaction below which a campus is flagged", "goes to the principal"],
  ["escalateDays", "Days past due before a flag moves up to head office", "applies to every flag except wellbeing"],
];
export function SettingsPage({ c }: { c: Ctx }) {
  const { d } = c;
  const [kpis, setK] = useState<Kpi[]>(d.kpis);
  const [rules, setR] = useState<Rules>(d.rules);
  const [w, setW] = useState<Record<string, number>>(d.weights);
  const [ok, setOk] = useState(false);
  const sum = QS_PARTS.reduce((n, p) => n + (w[p.key] || 0), 0);
  const upd = (i: number, ch: Partial<Kpi>) => { setK(kpis.map((k, j) => (j === i ? { ...k, ...ch } : k))); setOk(false); };
  return (
    <Page title="Settings: KPIs and alerts" sub="Every KPI has a formula, a frequency, an owner and a target. Change targets and alert lines here; the dashboards, red flags and reports follow at once."
      actions={<span className="acts"><Btn onClick={() => { setK(KPIS.map((k) => ({ ...k }))); setR({ ...RULES }); setW({ ...WEIGHTS }); setOk(false); }}><RotateCcw size={15} /> Defaults</Btn><Btn kind="pulse" disabled={sum !== 100} onClick={() => { saveSettings({ kpis, rules, weights: w }); setOk(true); }}><Save size={15} /> Save</Btn></span>}>
      {ok && <div className="callout"><CheckCircle2 size={17} /><span>Saved. Dashboards and red flags now use these settings.</span></div>}
      <Box title="KPIs">
        <div className="tbl"><table>
          <thead><tr><th>KPI and formula</th><th>Area</th><th>Target</th><th>Red when</th><th>Owner</th><th>How often</th></tr></thead>
          <tbody>{kpis.map((k, i) => (
            <tr key={k.key}>
              <td><b>{k.name}</b><br /><span className="tiny muted">{k.formula}</span></td>
              <td className="small">{k.area}</td>
              <td><input className="num" inputMode="decimal" value={k.target} onChange={(e) => upd(i, { target: Number(e.target.value) || 0 })} />{k.unit}</td>
              <td className="small">{k.better === "higher" ? "below" : "above"} <input className="num" inputMode="decimal" value={k.alert} onChange={(e) => upd(i, { alert: Number(e.target.value) || 0 })} />{k.unit}</td>
              <td><select className="sel sm" value={k.owner} onChange={(e) => upd(i, { owner: e.target.value })}>{["Head office", "Principal", "Coordinator", "Class teacher", "Accounts"].map((x) => <option key={x}>{x}</option>)}</select></td>
              <td><select className="sel sm" value={k.freq} onChange={(e) => upd(i, { freq: e.target.value as Kpi["freq"] })}>{["Daily", "Weekly", "Monthly", "Quarterly", "Termly"].map((x) => <option key={x}>{x}</option>)}</select></td>
            </tr>
          ))}</tbody>
        </table></div>
      </Box>
      <div className="grid2">
        <Box title="Automatic red flags">
          {RULE_TEXT.map(([key, label, note]) => (
            <div key={key} className="rule"><span><b>{label}</b><small className="muted">{note}</small></span><input className="num" inputMode="decimal" value={rules[key]} onChange={(e) => { setR({ ...rules, [key]: Number(e.target.value) || 0 }); setOk(false); }} /></div>
          ))}
          <p className="tiny muted">Attendance ownership: the class teacher marks by 8:30. Unmarked classes show on the coordinator&apos;s list, then on the principal&apos;s.</p>
        </Box>
        <Box title={<span className="acts"><Gauge size={18} /> Teacher quality score weights</span>} action={<Tag t={`${sum} of 100`} tone={sum === 100 ? "ok" : "bad"} />}>
          {QS_PARTS.map((p) => <div key={p.key} className="rule"><span><b>{p.label}</b></span><span className="acts"><input className="num" inputMode="numeric" value={w[p.key] ?? 0} onChange={(e) => { setW({ ...w, [p.key]: Number(e.target.value.replace(/\D/g, "")) || 0 }); setOk(false); }} />%</span></div>)}
          {sum !== 100 && <p className="small bad-t">The weights must add up to 100 before you can save.</p>}
        </Box>
      </div>
      <p className="tiny muted"><AlertTriangle size={12} /> Each change is kept with your name in the audit trail of the real product.</p>
    </Page>
  );
}

