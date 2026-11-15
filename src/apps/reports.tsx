"use client";
import Link from "next/link";
import { ArrowLeft, FileBarChart2, Printer, Send } from "lucide-react";
import { useState } from "react";
import {
  addDays, admissions, attRate, campus, contribution, feedbackFor, fmtKpi, kpiState, kpiValue, nice, onLeave, openFlags, parentService, pct, pendingFor, quality, staffOf, todaySlots, type Db,
} from "@/lib/data";
import { KpiTable } from "./today";
import { Bar, Box, Btn, Page, Table, Tag, Tile } from "./kit";
import type { Ctx } from "./scope";

type Def = { key: string; name: string; when: string; to: string; about: string; office?: boolean };
const REPORTS: Def[] = [
  { key: "daily", name: "Daily operations report", when: "Every school day, 3 pm", to: "Principals and head office", about: "Attendance, leave and cover, pending teacher tasks and new red flags." },
  { key: "weekly", name: "Weekly principal performance report", when: "Every Monday, 8 am", to: "Head office", about: "Each principal's campus against the KPIs, and what was closed this week." },
  { key: "monthly", name: "Monthly branch KPI report", when: "1st of each month", to: "Head office and the board", about: "Every branch on every KPI, ranked." },
  { key: "teachers", name: "Quarterly teacher performance report", when: "End of each quarter", to: "Principals", about: "Quality scores, their parts, and student feedback." },
  { key: "appraisal", name: "Annual teacher appraisal and increment report", when: "End of the academic year", to: "Head office and HR", about: "Score, band, contribution and the increment recommendation for each teacher." },
  { key: "students", name: "Annual student development report", when: "End of the academic year", to: "Principals and parents", about: "Activities, competitions, achievements and learning support." },
  { key: "parents", name: "Parent satisfaction report", when: "Monthly", to: "Principals and head office", about: "Queries, resolution time, meetings, visits and ratings." },
  { key: "branches", name: "Branch comparison and management report", when: "Quarterly", to: "Head office", about: "Branches side by side, and the actions management needs to take.", office: true },
];

export function Reports({ c }: { c: Ctx }) {
  const list = REPORTS.filter((r) => !r.office || c.role === "office");
  return (
    <Page title="Reports" sub="Made by the system from school records on a fixed schedule. Open any report to see it now, print it, or send it.">
      <div className="rep-grid">
        {list.map((r) => (
          <Link key={r.key} href={`/app/reports/${r.key}`} className="box rep">
            <span className="feed-ic k-class"><FileBarChart2 size={18} /></span>
            <b>{r.name}</b>
            <small className="muted">{r.about}</small>
            <span className="tiny"><b>{r.when}</b> · to {r.to.toLowerCase()}</span>
          </Link>
        ))}
      </div>
    </Page>
  );
}

const band = (d: Db, ids: string[]) => d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && ids.includes(t.campusId!)).map((t) => ({ t, q: quality(d, t) }));

export function ReportView({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const r = REPORTS.find((x) => x.key === id);
  const [sent, setSent] = useState(false);
  if (!r) return <Page title="Report not found"><Link className="b-btn line" href="/app/reports"><ArrowLeft size={16} /> All reports</Link></Page>;
  const ids = c.campusIds;
  const head = (
    <div className="rep-head">
      <span>{r.when} · to {r.to.toLowerCase()}</span>
      <span>Made {nice(d.today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {ids.map((x) => campus(d, x).name).join(", ")}</span>
    </div>
  );
  let body: React.ReactNode = null;

  if (id === "daily") {
    body = <>
      <Box title="By campus">
        <Table rows={ids} rowKey={(x) => x} cols={[
          ["Campus", (x) => <b>{campus(d, x).name}</b>],
          ["Attendance today", (x) => { const st = d.students.filter((s) => s.campusId === x).map((s) => s.id).filter((s) => !(d.att[s] ?? "").endsWith("?")); return st.length ? `${attRate(d, st, true)}%` : "Not marked"; }],
          ["Teachers on leave", (x) => d.staff.filter((t) => t.campusId === x && onLeave(d, t.id)).map((t) => t.name).join(", ") || "None"],
          ["Periods uncovered", (x) => { const n = todaySlots(d, x).filter((s) => s.away && !s.cover).length; return n ? <Tag t={String(n)} tone="bad" /> : "0"; }],
          ["Teachers with pending tasks", (x) => d.staff.filter((t) => t.campusId === x && (t.role === "teacher" || t.role === "montessori") && pendingFor(d, t).total).length],
          ["Red flags open", (x) => openFlags(d).filter((f) => f.campusId === x).length],
        ]} />
      </Box>
      <Box title="New red flags today">
        <Table rows={openFlags(d).filter((f) => ids.includes(f.campusId) && f.created >= addDays(d.today, -1) && f.cat !== "Wellbeing")} rowKey={(f) => f.id} empty="None today." cols={[["Issue", (f) => f.title], ["Responsible", (f) => f.owner], ["Action required", (f) => f.action ?? "Review the evidence"]]} />
      </Box>
    </>;
  } else if (id === "weekly" || id === "monthly" || id === "branches") {
    const bad = ids.flatMap((x) => d.kpis.filter((k) => kpiState(k, kpiValue(d, k.key, [x])) === "bad").map((k) => ({ x, k })));
    body = <>
      <Box title="KPIs by branch"><KpiTable c={c} ids={ids} /></Box>
      <Box title="Actions for management">
        <ul className="list">{bad.map(({ x, k }) => (
          <li key={x + k.key} className="item"><span className="grow"><b>{campus(d, x).name}: {k.name.toLowerCase()} at {fmtKpi(k, kpiValue(d, k.key, [x]))}</b><small>Target {fmtKpi(k, k.target)}. Owner: {k.owner === "Principal" ? staffOf(d, campus(d, x).principal).name : k.owner}. Review by {nice(addDays(d.today, 7))}.</small></span></li>
        ))}</ul>
        {!bad.length && <p className="muted small">Every KPI is above its alert line.</p>}
      </Box>
    </>;
  } else if (id === "teachers" || id === "appraisal") {
    const rows = band(d, ids).sort((a, b) => b.q.score - a.q.score);
    body = (
      <Box title={id === "appraisal" ? "Appraisal and increment recommendations" : "Teacher quality scores"}>
        <Table rows={rows} rowKey={(x) => x.t.id} href={(x) => `/app/performance/${x.t.id}`} cols={[
          ["Teacher", (x) => <span><b>{x.t.name}</b><br /><span className="tiny muted">{x.t.title} · {campus(d, x.t.campusId!).name}</span></span>],
          ["Score", (x) => <b>{x.q.score}</b>],
          ["Band", (x) => <Tag t={x.q.band} tone={x.q.band === "Outstanding" ? "ok" : x.q.band === "Good" ? "info" : x.q.band === "Needs support" ? "warn" : "bad"} />],
          ...(id === "teachers"
            ? [["Student feedback", (x: (typeof rows)[number]) => feedbackFor(d, x.t).map((f) => `${f.q} ${f.score}`).join(" · ")] as [string, (x: (typeof rows)[number]) => React.ReactNode],
               ["Weakest part", (x: (typeof rows)[number]) => Object.entries(x.q.parts).sort((a, b) => a[1] - b[1])[0][0]] as [string, (x: (typeof rows)[number]) => React.ReactNode]]
            : [["Extra and remedial classes", (x: (typeof rows)[number]) => `${contribution(d, x.t).extra} extra · ${contribution(d, x.t).remedial} remedial`] as [string, (x: (typeof rows)[number]) => React.ReactNode],
               ["Recommendation", (x: (typeof rows)[number]) => x.q.band === "Outstanding" ? "Top increment" : x.q.band === "Good" ? "Standard increment" : x.q.band === "Needs support" ? "Standard, with a support plan" : "Held, review in one term"] as [string, (x: (typeof rows)[number]) => React.ReactNode]]),
        ]} />
      </Box>
    );
  } else if (id === "students") {
    const studs = d.students.filter((s) => ids.includes(s.campusId));
    const acts = d.activities.filter((a) => ids.includes(d.classes.find((k) => k.id === a.classId)!.campusId));
    body = <>
      <div className="tiles">
        <Tile label="Class activities and projects" value={acts.filter((a) => a.kind === "Class activity" || a.kind === "Project").length} />
        <Tile label="Achievements recorded" value={acts.filter((a) => a.kind === "Achievement").reduce((n, a) => n + (a.studentIds?.length ?? 0), 0) + d.competitions.reduce((n, x) => n + x.results.length, 0)} />
        <Tile label="Competition entries" value={d.competitions.reduce((n, x) => n + x.interested.filter((s) => studs.some((y) => y.id === s)).length, 0)} note={`${d.competitions.length} competitions shared`} />
        <Tile label="On learning support plans" value={d.plans.filter((p) => p.status !== "Closed" && studs.some((s) => s.id === p.studentId)).length} />
      </div>
      <Box title="Competitions">
        <Table rows={d.competitions} rowKey={(x) => x.id} cols={[["Competition", (x) => <b>{x.name}</b>], ["Shared by", (x) => x.sharedBy], ["Interested", (x) => x.interested.length], ["Results", (x) => x.results.length]]} />
      </Box>
    </>;
  } else if (id === "parents") {
    body = (
      <Box title="Parent services by campus">
        <Table rows={ids.map((x) => ({ x, ...parentService(d, [x]) }))} rowKey={(r) => r.x} cols={[
          ["Campus", (r) => <b>{campus(d, r.x).name}</b>], ["Meetings", (r) => r.ptm], ["Visits", (r) => r.visits], ["Queries", (r) => r.received],
          ["Resolved", (r) => `${r.resolved} (${pct(r.resolved, r.received)}%)`], ["Avg days", (r) => r.avgDays], ["Rating", (r) => <span className="acts"><Bar p={r.rating * 20} /> {r.rating}</span>],
        ]} />
      </Box>
    );
  }
  if (id !== "students" && id !== "parents" && id !== "teachers" && id !== "appraisal") {
    const a = admissions(d, ids);
    body = <><div className="tiles"><Tile label="Enrolled" value={a.enrolled} note={`${a.vacant} seats vacant`} /><Tile label="Parent rating" value={parentService(d, ids).rating} note="out of 5" /><Tile label="Open red flags" value={openFlags(d).filter((f) => ids.includes(f.campusId)).length} /></div>{body}</>;
  }
  return (
    <Page title={r.name} sub={r.about} actions={<span className="acts"><Link className="b-btn line" href="/app/reports"><ArrowLeft size={16} /> All reports</Link><Btn onClick={() => window.print()}><Printer size={15} /> Print</Btn><Btn kind="ink" onClick={() => setSent(true)}><Send size={15} /> {sent ? "Sent" : "Send now"}</Btn></span>}>
      {head}
      {sent && <p className="small ok-t">Sent to {r.to.toLowerCase()}.</p>}
      {body}
    </Page>
  );
}
