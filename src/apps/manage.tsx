"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowRight, BellRing, Check, ClipboardCheck, MessageSquare, NotebookPen, School, Star, UserCheck } from "lucide-react";
import { admissions, attRate, campus, nice, nudge, openFlags, parentService, pct, pendingFor, staffOf, streak, type Db } from "@/lib/data";
import { metrics } from "./office";
import { Bar, Box, Btn, Page, Table, Tag, Tile, Who } from "./kit";
import type { Ctx } from "./scope";
import { KpiCards, KpiTable } from "./today";

/* ---------- Admissions and capacity ---------- */
export function Admissions({ c }: { c: Ctx }) {
  const { d } = c;
  const a = admissions(d, c.campusIds);
  const many = c.campusIds.length > 1;
  const low = a.rows.filter((r) => r.use < 80).sort((x, y) => x.use - y.use);
  return (
    <Page title="Admissions and capacity" sub="Approved seats, enrolled children and where the empty seats are, by campus and class.">
      <div className="tiles">
        <Tile label="Approved capacity" value={a.cap} note="seats across all classes" />
        <Tile label="Enrolled" value={a.enrolled} note={`${a.use}% of capacity used`} />
        <Tile label="Vacant seats" value={a.vacant} note={`${low.length} classes under 80% full`} tone={a.vacant > 40 ? "down" : undefined} />
        <Tile label="New admissions this session" value={`${a.admitted} of ${a.target}`} note={`${pct(a.admitted, a.target)}% of the target`} tone={a.admitted < a.target * 0.8 ? "down" : "up"} />
      </div>
      <Box title="New admissions, last 12 months" action={<span className="tiny muted">Peaks show the admission season</span>}><Trend d={d} ids={c.campusIds} /></Box>
      {many && (
        <Box title="By campus">
          <Table rows={c.campusIds.map((id) => ({ id, ...admissions(d, [id]) }))} rowKey={(r) => r.id} cols={[
            ["Campus", (r) => <b>{campus(d, r.id).name}</b>],
            ["Capacity", (r) => r.cap],
            ["Enrolled", (r) => r.enrolled],
            ["Vacant", (r) => <b>{r.vacant}</b>],
            ["Used", (r) => <span className="acts"><Bar p={r.use} /> {r.use}%</span>],
            ["Admissions vs target", (r) => <span className="acts"><Bar p={pct(r.admitted, r.target)} /> {r.admitted} of {r.target}</span>],
          ]} />
        </Box>
      )}
      <Box title="Vacant seats by class" action={<span className="tiny muted">Lowest filled first</span>}>
        <Table rows={[...a.rows].sort((x, y) => x.use - y.use)} rowKey={(r) => r.k.id} cols={[
          ["Class", (r) => <span><b>{r.k.name}</b>{many && <><br /><span className="tiny muted">{campus(d, r.k.campusId).name}</span></>}</span>],
          ["Seats", (r) => r.k.cap],
          ["Enrolled", (r) => r.n],
          ["Vacant", (r) => <b>{r.vacant}</b>],
          ["Filled", (r) => <span className="acts"><Bar p={r.use} /> {r.use}%</span>],
          ["New this session", (r) => `${r.k.admitted} of ${r.k.target}`],
          ["", (r) => r.use < 80 ? <Tag t="Low enrolment" tone="bad" /> : r.vacant === 0 ? <Tag t="Full" tone="ok" /> : null],
        ]} />
      </Box>
      {low.length > 0 && (
        <Box title="Where to focus admissions">
          <ul className="list">{low.slice(0, 5).map((r) => (
            <li key={r.k.id} className="item"><span className="ic warn"><School size={17} /></span>
              <span className="grow"><b>{campus(d, r.k.campusId).name}, {r.k.name}: {r.vacant} seats free</b><small>{r.use}% full · {r.k.admitted} new of a target of {r.k.target}. Worth a campaign for this grade.</small></span></li>
          ))}</ul>
        </Box>
      )}
    </Page>
  );
}

/* ---------- Teacher pending tasks and responses ---------- */
export function PendingTasks({ c }: { c: Ctx }) {
  const { d } = c;
  const [sent, setSent] = useState<string[]>([]);
  const teachers = d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && c.campusIds.includes(t.campusId!));
  const rows = teachers.map((t) => ({ t, p: pendingFor(d, t) })).sort((a, b) => b.p.total - a.p.total);
  const sum = (f: (p: ReturnType<typeof pendingFor>) => number) => rows.reduce((n, r) => n + f(r.p), 0);
  const many = c.campusIds.length > 1;
  const remind = (staffId: string, text: string) => { nudge(staffId, c.myName, text); setSent([...sent, staffId]); };
  const what = (p: ReturnType<typeof pendingFor>) => [
    p.unmarked.length && `attendance not marked (${p.unmarked.map((k) => k.name).join(", ")})`,
    p.hw.length && `${p.hw.length} homework not checked`,
    p.replies.length && `${p.replies.length} parent messages waiting`,
    p.queries.length && `${p.queries.length} parent queries open`,
    p.lessons && `${p.lessons} lesson records missing`,
    p.flags.length && `${p.flags.length} overdue follow-ups`,
  ].filter(Boolean).join(", ");
  return (
    <Page title="Teacher pending tasks and responses" sub="Every teacher in your reporting line and what they still owe, taken from the records. Follow up with one click.">
      <div className="tiles">
        <Tile label="Attendance not marked" value={sum((p) => p.unmarked.length)} note="classes today" tone={sum((p) => p.unmarked.length) ? "down" : undefined} />
        <Tile label="Homework not checked" value={sum((p) => p.hw.length)} note="past the due date" tone={sum((p) => p.hw.length) > 3 ? "down" : undefined} />
        <Tile label="Parent queries waiting" value={sum((p) => p.queries.length + p.replies.length)} note={`${sum((p) => p.complaints.length)} of them complaints`} tone={sum((p) => p.complaints.length) ? "down" : undefined} />
        <Tile label="Lesson records missing" value={sum((p) => p.lessons)} note="against the plan" />
        <Tile label="Overdue follow-ups" value={sum((p) => p.flags.length)} note="red flags past their date" />
      </div>
      <Box title={`${rows.filter((r) => r.p.total).length} of ${rows.length} teachers have something pending`}>
        <Table rows={rows} rowKey={(r) => r.t.id} cols={[
          ["Teacher", (r) => <Who name={r.t.name} sub={`${r.t.title}${many ? ` · ${campus(d, r.t.campusId!).name}` : ""}`} />],
          ["Attendance", (r) => r.p.unmarked.length ? <Tag t="Not marked" tone="bad" /> : <Tag t="Marked" tone="ok" />],
          ["Homework to check", (r) => r.p.hw.length || "—"],
          ["Parent replies", (r) => r.p.replies.length + r.p.queries.length || "—"],
          ["Lesson records", (r) => r.p.lessons || "—"],
          ["Overdue", (r) => r.p.flags.length || "—"],
          ["", (r) => r.p.total === 0 ? <span className="acts tiny muted"><Check size={14} /> All clear</span>
            : sent.includes(r.t.id) || d.nudges.some((n) => n.staffId === r.t.id && n.at === d.today) ? <Tag t="Reminder sent" tone="info" />
            : <Btn sm onClick={() => remind(r.t.id, `Please complete today: ${what(r.p)}.`)}><BellRing size={14} /> Remind</Btn>],
        ]} />
      </Box>
      <p className="tiny muted">A reminder goes to the teacher&apos;s app and is kept in their record. Pending items clear on their own once the teacher does the work.</p>
    </Page>
  );
}

/* ---------- Parent services ---------- */
export function ParentServices({ c }: { c: Ctx }) {
  const { d } = c;
  const m = parentService(d, c.campusIds);
  const many = c.campusIds.length > 1;
  const staff = d.staff.filter((t) => c.campusIds.includes(t.campusId ?? "") && (t.role === "teacher" || t.role === "montessori" || t.role === "principal"));
  const byStaff = staff.map((t) => {
    const q = d.requests.filter((x) => x.owner === t.name && x.kind !== "Supply");
    const done = q.filter((x) => x.status === "Resolved");
    const rated = done.filter((x) => x.rating);
    return { t, q: q.length, done: done.length, open: q.length - done.length, rating: rated.length ? (rated.reduce((a, x) => a + x.rating!, 0) / rated.length).toFixed(1) : "—", msgs: d.threads.filter((x) => x.staffId === t.id).length };
  }).filter((r) => r.q || r.msgs).sort((a, b) => b.open - a.open);
  return (
    <Page title="Parent services" sub="How well parents are heard, measured from queries, meetings and visits this month.">
      <div className="tiles">
        <Tile label="Parent-teacher meetings" value={m.ptm} note="held this month" />
        <Tile label="Parent visits" value={m.visits} note="to the school this month" />
        <Tile label="Queries and complaints" value={m.received} note={`${m.complaints} complaints`} />
        <Tile label="Resolved" value={m.resolved} note={`${pct(m.resolved, m.received)}% of all received`} tone="up" />
        <Tile label="Pending" value={m.pending} note={`${m.late} past the 3-day target`} tone={m.late ? "down" : undefined} href="/app/requests" />
        <Tile label="Average time to resolve" value={`${m.avgDays} days`} note="target: 3 days" tone={m.avgDays > 3 ? "down" : "up"} />
        <Tile label="Parent satisfaction" value={<span className="acts">{m.rating} <Star size={20} fill="currentColor" /></span>} note="out of 5, after each query" tone={m.rating < 4 ? "down" : "up"} />
      </div>
      {many && (
        <Box title="By campus">
          <Table rows={c.campusIds.map((id) => ({ id, ...parentService(d, [id]) }))} rowKey={(r) => r.id} cols={[
            ["Campus", (r) => <b>{campus(d, r.id).name}</b>],
            ["Meetings", (r) => r.ptm], ["Visits", (r) => r.visits], ["Received", (r) => r.received], ["Resolved", (r) => r.resolved],
            ["Pending", (r) => r.late ? <span className="acts">{r.pending} <Tag t={`${r.late} late`} tone="bad" /></span> : r.pending],
            ["Avg days", (r) => <b className={r.avgDays > 3 ? "bad-t" : ""}>{r.avgDays}</b>],
            ["Satisfaction", (r) => <span className="acts"><Bar p={r.rating * 20} /> {r.rating}</span>],
          ]} />
        </Box>
      )}
      <Box title="Teacher-wise follow-up record">
        <Table rows={byStaff} rowKey={(r) => r.t.id} cols={[
          ["Staff", (r) => <Who name={r.t.name} sub={`${r.t.title}${many ? ` · ${campus(d, r.t.campusId!).name}` : ""}`} />],
          ["Queries owned", (r) => r.q], ["Resolved", (r) => r.done],
          ["Open", (r) => r.open ? <Tag t={String(r.open)} tone="warn" /> : "—"],
          ["Parent rating", (r) => r.rating],
          ["Message threads", (r) => r.msgs],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- KPIs against their targets ---------- */
export function KpiBoard({ c }: { c: Ctx }) {
  const ids = c.campusIds;
  return (
    <Page title={ids.length > 1 ? "Branch comparison" : "School KPIs"} sub="Every KPI against its target. Amber is below target; red is past the alert line set in Settings. Hover a KPI on the overview to see its formula.">
      {ids.length === 1 && <KpiCards c={c} ids={ids} />}
      <Box title="Every KPI"><KpiTable c={c} ids={ids} /></Box>
    </Page>
  );
}

function Trend({ d, ids }: { d: Db; ids: string[] }) {
  const n = Array.from({ length: 12 }, (_, i) => ids.reduce((a, id) => a + (d.admTrend[id]?.[i] ?? 0), 0));
  const max = Math.max(1, ...n);
  const month = (i: number) => { const x = new Date(d.today + "T12:00:00"); x.setMonth(x.getMonth() - 11 + i); return x.toLocaleDateString("en-GB", { month: "short" }); };
  return (
    <div className="trend">{n.map((v, i) => <div key={i} className={v === max ? "peak" : ""}><b className="tiny">{v}</b><i style={{ height: `${Math.max(4, (v / max) * 100)}px` }} /><small>{month(i)}</small></div>)}</div>
  );
}
