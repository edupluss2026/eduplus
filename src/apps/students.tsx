"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { MILESTONES, attRate, campus, klass, level, maxOf, nice, parentOf, pct, reportFor, rs, staffOf, status, total, type Db, type Student } from "@/lib/data";
import { Bar, Box, Page, Table, Tabs, Tag, Tile, Who } from "./kit";
import { canOpenPlan, flagsFor, type Ctx } from "./scope";
import { LearningRecord } from "./develop";

export const lastTest = (d: Db, s: Student) => d.assessments.filter((a) => a.classId === s.classId && a.stage === "released").sort((a, b) => b.date.localeCompare(a.date))[0];
export const hwRate = (d: Db, s: Student) => {
  const hw = d.homework.filter((h) => h.classId === s.classId && h.due <= d.today);
  return pct(hw.filter((h) => h.subs[s.id] === "done" || h.subs[s.id] === "late").length, hw.length);
};
export const Dots = ({ row, days }: { row: string; days: string[] }) => (
  <div className="dots" aria-label="Attendance, last 20 school days">{row.split("").map((m, i) => <i key={i} className={m === "?" ? "q" : m} title={`${nice(days[i])}: ${m === "P" ? "Present" : m === "A" ? "Absent" : m === "L" ? "Late" : "Not marked"}`} />)}</div>
);

export function Students({ c }: { c: Ctx }) {
  const { d } = c;
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");
  const classes = d.classes.filter((k) => c.classIds.includes(k.id));
  const flags = flagsFor(c);
  const list = d.students.filter((s) => c.studentIds.has(s.id) && (!cls || s.classId === cls) && s.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Students" sub={`${list.length} of ${c.studentIds.size} children you can see`}>
      <div className="acts">
        <input className="inp" style={{ maxWidth: 320 }} placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        {classes.length > 1 && <select className="inp" style={{ maxWidth: 260 }} value={cls} onChange={(e) => setCls(e.target.value)}><option value="">All classes</option>{classes.map((k) => <option key={k.id} value={k.id}>{k.name}, {campus(d, k.campusId).name}</option>)}</select>}
      </div>
      <Box>
        <Table rows={list.slice(0, 120)} rowKey={(s) => s.id} href={(s) => `/app/students/${s.id}`} cols={[
          ["Child", (s) => <Who name={s.name} sub={`Roll ${s.roll}`} />],
          ["Class", (s) => `${klass(d, s.classId).name}${c.campusIds.length > 1 ? `, ${campus(d, s.campusId).name}` : ""}`],
          ["Attendance", (s) => { const p = attRate(d, [s.id]); return <span className="acts"><Bar p={p} tone={p >= 90 ? "ok" : p >= 80 ? "warn" : "bad"} /> {p}%</span>; }],
          ["Last test", (s) => { const a = lastTest(d, s); if (!a) return <span className="muted">Milestones</span>; const p = pct(total(a, s.id), maxOf(a)); return <Tag t={`${p}%`} tone={p >= 75 ? "ok" : p >= 55 ? "info" : "bad"} />; }],
          ["Homework", (s) => klass(d, s.classId).grade === "M1" ? "" : `${hwRate(d, s)}%`],
          ["Flags", (s) => { const n = flags.filter((f) => f.studentId === s.id && f.status !== "Resolved" && f.status !== "Dismissed").length; return n ? <Tag t={String(n)} tone="bad" /> : ""; }],
        ]} />
        {list.length > 120 && <p className="tiny muted">Showing the first 120. Search to narrow down.</p>}
      </Box>
    </Page>
  );
}

const WHOLE = (s: Student) => [
  ["Academic", s.ab > 0.7 ? "Explains methods in Maths and helps others." : "Building confidence in reading aloud; improving week by week."],
  ["Social", s.ab > 0.6 ? "Works well in pairs and groups." : "Prefers small groups; joins in with a set role."],
  ["Emotional", "Settles quickly in the morning; asks for help when stuck."],
  ["Creative", s.roll % 2 ? "Strong ideas in art and story writing." : "Enjoys building and design tasks."],
  ["Physical", s.roll % 3 ? "Takes part in PE and games; good coordination." : "Enjoys outdoor play; working on catching and throwing."],
];

export function StudentProfile({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const s = d.students.find((x) => x.id === id);
  const [tab, setTab] = useState("Overview");
  if (!s || !c.studentIds.has(s.id)) return <Page title="Not found"><Link className="b-btn line" href="/app/students"><ArrowLeft size={16} /> Students</Link></Page>;
  const k = klass(d, s.classId);
  const mont = k.grade === "M1";
  const tests = d.assessments.filter((a) => a.classId === s.classId && a.stage === "released");
  const plans = d.plans.filter((p) => p.studentId === s.id);
  const flags = flagsFor(c).filter((f) => f.studentId === s.id);
  const rep = reportFor(d, s.id);
  const vouchers = d.vouchers.filter((v) => v.studentId === s.id);
  const showFees = ["office", "principal", "accounts"].includes(c.role);
  const tabs = ["Overview", mont ? "Milestones" : "Learning", ...(mont ? [] : ["Homework"]), "Support", ...(showFees ? ["Fees"] : [])];
  return (
    <Page title={s.name} sub={<>{k.name} · {campus(d, s.campusId).name} · class teacher {staffOf(d, k.teacherId).name} · parent {parentOf(d, s).name}</>} actions={<Link className="b-btn line" href="/app/students"><ArrowLeft size={16} /> Students</Link>}>
      <div className="tiles">
        <Tile label="Attendance this month" value={`${attRate(d, [s.id])}%`} />
        {!mont && <Tile label="Latest test" value={tests[0] ? `${pct(total(tests[0], s.id), maxOf(tests[0]))}%` : "None"} note={tests[0]?.title} />}
        {!mont && <Tile label="Homework done" value={`${hwRate(d, s)}%`} />}
        {mont && <Tile label="Milestones achieved" value={Object.values(d.obs[s.id] ?? {}).filter((x) => x === "Achieved").length} note={`of ${MILESTONES.reduce((n, g) => n + g.items.length, 0)}`} />}
        <Tile label="Open flags" value={flags.filter((f) => f.status !== "Resolved" && f.status !== "Dismissed").length} />
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} />
      {tab === "Overview" && (
        <div className="grid2">
          <Box title="Attendance, last 20 school days"><Dots row={d.att[s.id]} days={d.days} /><p className="tiny muted">Green present · yellow late · red absent · grey not marked yet</p></Box>
          <Box title={`Daily report, ${nice(rep.date, { weekday: "short", day: "numeric", month: "short" })}`}>
            <div className="kv"><span>Learning objectives evidenced</span><b>{rep.objectives}%</b></div>
            <div className="kv"><span>Tasks</span><b>{rep.tasks}</b></div>
            <div className="kv"><span>Participation</span><b>{rep.participation}</b></div>
            <div className="kv"><span>Teacher note</span><b>{rep.note}</b></div>
            <div className="kv"><span>Home activity</span><b>{rep.home}</b></div>
          </Box>
          <Box title="Whole child">
            {WHOLE(s).map(([a, t]) => <div className="kv" key={a}><span>{a}</span><b style={{ fontWeight: 600 }}>{t}</b></div>)}
            <p className="tiny muted">Described in words on purpose. Development is not reduced to a single score.</p>
          </Box>
        </div>
      )}
      {tab === "Learning" && <LearningRecord c={c} sid={s.id} />}
      {tab === "Learning" && tests.map((a) => (
        <Box key={a.id} title={`${a.title}: ${total(a, s.id)} of ${maxOf(a)}`} action={<span className="tiny muted">{nice(a.date)}</span>}>
          <Table rows={a.topics.map((t, i) => ({ t, i }))} rowKey={(r) => r.t.name} cols={[
            ["Topic", (r) => r.t.name],
            ["Marks", (r) => `${a.marks[s.id][r.i]} / ${r.t.max}`],
            ["", (r) => <Bar p={pct(a.marks[s.id][r.i], r.t.max)} />],
            ["Status", (r) => <Tag t={level(pct(a.marks[s.id][r.i], r.t.max))} />],
          ]} />
        </Box>
      ))}
      {tab === "Milestones" && (
        <Box title="Milestones">
          {MILESTONES.map((g) => (
            <div key={g.area} style={{ display: "grid", gap: 4 }}>
              <b className="small">{g.area}</b>
              {g.items.map((m) => <div className="kv" key={m}><span>{m}</span><Tag t={d.obs[s.id]?.[m] ?? "Not assessed"} /></div>)}
            </div>
          ))}
          <p className="tiny muted">Not assessed is different from not yet. A shared activity does not mean every child met the goal.</p>
        </Box>
      )}
      {tab === "Homework" && (
        <Box>
          <Table rows={d.homework.filter((h) => h.classId === s.classId)} rowKey={(h) => h.id} cols={[
            ["Task", (h) => <span><b>{h.title}</b><br /><span className="tiny muted">{h.subject}</span></span>],
            ["Due", (h) => nice(h.due)],
            ["Status", (h) => { const v = h.subs[s.id]; return <Tag t={v === "done" ? "Done" : v === "late" ? "Late" : v === "missing" ? "Missing" : "Open"} />; }],
          ]} />
        </Box>
      )}
      {tab === "Support" && (
        <div className="grid2">
          <Box title="Support plans">
            {!plans.length && <p className="empty">No support plan. Create one from a flag or with the inclusion lead.</p>}
            <div className="list">
              {plans.map((p) => canOpenPlan(c, p) ? (
                <Link key={p.id} href={`/app/plans/${p.id}`} className="item"><span className="grow"><b>{p.area}: {p.gap}</b><small>Owner {p.owner} · review {nice(p.review)}</small></span><Tag t={p.status} /></Link>
              ) : (
                <div key={p.id} className="item"><span className="ic bad"><Lock size={16} /></span><span className="grow"><b>Restricted support record</b><small>Ask the inclusion lead for access.</small></span></div>
              ))}
            </div>
          </Box>
          <Box title="Flags">
            <div className="list">{flags.map((f) => <Link key={f.id} href={`/app/flags/${f.id}`} className="item"><span className="grow"><b>{f.title}</b><small>{f.cat} · {nice(f.created)}</small></span><Tag t={f.status} /></Link>)}</div>
            {!flags.length && <p className="empty">No flags.</p>}
          </Box>
        </div>
      )}
      {tab === "Fees" && (
        <Box title="Fee vouchers">
          <Table rows={vouchers} rowKey={(v) => v.id} cols={[
            ["Month", (v) => v.month], ["Amount", (v) => rs(v.amount)], ["Due", (v) => nice(v.due)],
            ["Status", (v) => <Tag t={status(v, d.today)} />], ["Paid", (v) => v.paidOn ? `${nice(v.paidOn)} by ${v.method}` : ""],
          ]} />
        </Box>
      )}
    </Page>
  );
}
