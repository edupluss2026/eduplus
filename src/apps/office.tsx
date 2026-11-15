"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Info } from "lucide-react";
import { addDays, attRate, campus, classAvg, klass, maxOf, nice, openFlags, pct, rs, staffOf, status, streak, topicAvg, type Db } from "@/lib/data";
import { Bar, Box, Page, Table, Tag, Tile, Who } from "./kit";
import { flagsFor, plansFor, type Ctx } from "./scope";

/** The seven numbers management asks about first, for any set of campuses. */
export function metrics(d: Db, campusIds: string[]) {
  const studs = d.students.filter((s) => campusIds.includes(s.campusId));
  const ids = studs.map((s) => s.id);
  const cap = d.campuses.filter((c) => campusIds.includes(c.id)).reduce((n, c) => n + c.capacity, 0);
  const marked = ids.filter((id) => d.att[id]?.slice(-1) !== "?");
  const teachers = d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && campusIds.includes(t.campusId!));
  const month = d.vouchers.filter((v) => v.due.slice(0, 7) === d.today.slice(0, 7) && ids.includes(v.studentId));
  const late = d.vouchers.filter((v) => ids.includes(v.studentId) && status(v, d.today) === "Overdue");
  const flags = openFlags(d).filter((f) => campusIds.includes(f.campusId));
  const plans = d.plans.filter((p) => ids.includes(p.studentId) && p.status !== "Closed");
  const reqs = d.requests.filter((r) => campusIds.includes(r.campusId) && r.kind !== "Supply");
  return {
    enrolled: studs.length, cap, seats: cap - studs.length,
    attToday: attRate(d, marked, true), attMonth: attRate(d, ids), repeat: ids.filter((id) => streak(d.att[id]) >= 3).length, unmarked: ids.length - marked.length,
    lessons: pct(teachers.reduce((n, t) => n + t.lessonsDone, 0), teachers.reduce((n, t) => n + t.lessonsDue, 0)),
    pending: teachers.reduce((n, t) => n + t.lessonsDue - t.lessonsDone, 0),
    teacherAtt: pct(teachers.reduce((n, t) => n + t.present, 0), teachers.length * 20),
    review: flags.filter((f) => f.studentId && f.cat === "Academic").length,
    collected: pct(month.reduce((n, v) => n + v.paid, 0), month.reduce((n, v) => n + v.amount, 0)),
    overdue: late.reduce((n, v) => n + v.amount - v.paid, 0), overdueCount: late.length,
    plans: plans.length, reviewsDue: plans.filter((p) => p.review <= d.today).length,
    reqOpen: reqs.filter((r) => r.status !== "Resolved").length, reqLate: reqs.filter((r) => r.status !== "Resolved" && r.due < d.today).length,
    flags: flags.length, flagsLate: flags.filter((f) => f.due < d.today).length,
  };
}

function SevenTiles({ d, ids }: { d: Db; ids: string[] }) {
  const m = metrics(d, ids);
  return (
    <div className="tiles">
      <Tile label="Admissions and capacity" value={m.enrolled} note={`${m.seats} seats free of ${m.cap}`} href="/app/students" />
      <Tile label="Attendance today" value={m.unmarked === m.enrolled ? "Not marked" : `${m.attToday}%`} note={`${m.repeat} children absent 3+ days${m.unmarked ? ` · ${m.unmarked} not marked yet` : ""}`} tone={m.repeat ? "down" : undefined} href="/app/flags?cat=Attendance" />
      <Tile label="Academic health" value={`${m.lessons}%`} note={`lesson records on time · ${m.review} children flagged`} href="/app/exams" />
      <Tile label="Fees this month" value={`${m.collected}%`} note={`${rs(m.overdue)} overdue on ${m.overdueCount} vouchers`} tone={m.overdueCount > 10 ? "down" : undefined} href="/app/fees" />
      <Tile label="People and teaching" value={`${m.teacherAtt}%`} note={`teacher attendance · ${m.pending} lesson records pending`} tone={m.pending > 4 ? "down" : undefined} href="/app/performance" />
      <Tile label="Student support" value={m.plans} note={`open support plans · ${m.reviewsDue} reviews due`} href="/app/plans" />
      <Tile label="Parent services" value={m.reqOpen} note={`open requests · ${m.reqLate} past their target`} tone={m.reqLate ? "down" : undefined} href="/app/requests" />
    </div>
  );
}

export function FlagList({ c, limit }: { c: Ctx; limit?: number }) {
  const list = flagsFor(c).filter((f) => f.status !== "Resolved" && f.status !== "Dismissed").sort((a, b) => a.due.localeCompare(b.due));
  return (
    <div className="list">
      {list.slice(0, limit ?? 99).map((f) => (
        <Link key={f.id} href={`/app/flags/${f.id}`} className="item">
          <span className={`ic ${f.due < c.d.today ? "bad" : "warn"}`}><AlertTriangle size={17} /></span>
          <span className="grow"><b>{f.title}</b><small>{f.cat} · {campus(c.d, f.campusId).name} · owner {f.owner} · due {f.due < c.d.today ? `${nice(f.due)} (late)` : nice(f.due)}</small></span>
          <Tag t={f.status} />
        </Link>
      ))}
      {!list.length && <p className="empty">Nothing waiting. Well done.</p>}
    </div>
  );
}

function CampusCompare({ d, ids }: { d: Db; ids: string[] }) {
  const rows = d.campuses.filter((x) => ids.includes(x.id)).map((cp) => {
    const tests = d.assessments.filter((a) => a.title === "Maths term test" && klass(d, a.classId).campusId === cp.id);
    const all = tests.flatMap((a) => Object.keys(a.marks).map((sid) => a.marks[sid]));
    const topics = tests[0]?.topics ?? [];
    const tAvg = topics.map((t, i) => pct(all.reduce((n, m) => n + m[i], 0), all.length * t.max));
    const avg = pct(all.reduce((n, m) => n + m.reduce((x, y) => x + y, 0), 0), all.length * (tests[0] ? maxOf(tests[0]) : 1));
    const weak = topics[tAvg.indexOf(Math.min(...tAvg))]?.name ?? "";
    return { cp, avg, tAvg, topics, weak, spread: tests[0]?.spread ?? "Low", released: tests.every((t) => t.stage === "released") };
  });
  const topics = rows[0]?.topics ?? [];
  return (
    <Box title="Class 6 Maths term test, every campus" action={<span className="tiny muted">Question-level marks from scanned papers</span>}>
      <Table rows={rows} rowKey={(r) => r.cp.id} cols={[
        ["Campus", (r) => <b>{r.cp.name}</b>],
        ["Average", (r) => <span className="acts"><Bar p={r.avg} /> {r.avg}%</span>],
        ...topics.map((t, i) => [t.name, (r: (typeof rows)[number]) => <span style={{ fontWeight: r.weak === t.name ? 800 : 500, color: r.tAvg[i] < 55 ? "var(--bad)" : undefined }}>{r.tAvg[i]}%</span>] as [string, (r: (typeof rows)[number]) => React.ReactNode]),
        ["Weakest topic", (r) => r.weak],
        ["Marking spread", (r) => r.spread === "High" ? <Tag t="High: review" tone="bad" /> : <Tag t="Low" tone="ok" />],
        ["Status", (r) => r.released ? <Tag t="Released" /> : <Tag t="In review" />],
      ]} />
      <p className="tiny muted">Marking spread compares double-marked sample papers. High means two teachers gave the same answer different marks.</p>
    </Box>
  );
}

export function NetworkHome({ c }: { c: Ctx }) {
  const { d } = c;
  return (
    <Page title={`Good morning, ${c.myName.split(" ")[0]}`} sub={`${d.campuses.length} campuses · ${d.students.length} students · ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`}>
      <SevenTiles d={d} ids={c.campusIds} />
      <div className="grid2">
        <Box title="Needs action" action={<Link className="tiny b" href="/app/flags">All flags <ArrowRight size={13} style={{ display: "inline" }} /></Link>}>
          <FlagList c={c} limit={6} />
        </Box>
        <Box title="Campuses at a glance">
          <Table rows={d.campuses} rowKey={(x) => x.id} cols={[
            ["Campus", (x) => <Who name={x.name} sub={`${x.city} · ${staffOf(d, x.principal).name}`} ink />],
            ["Attendance", (x) => `${metrics(d, [x.id]).attMonth}%`],
            ["Fees", (x) => `${metrics(d, [x.id]).collected}%`],
            ["Open flags", (x) => { const n = metrics(d, [x.id]).flags; return <Tag t={String(n)} tone={n > 4 ? "bad" : "warn"} />; }],
          ]} />
        </Box>
      </div>
      <CampusCompare d={d} ids={c.campusIds} />
    </Page>
  );
}

export function CampusHome({ c }: { c: Ctx }) {
  const { d } = c;
  const cp = campus(d, c.campusIds[0]);
  const classes = d.classes.filter((k) => k.campusId === cp.id);
  return (
    <Page title={`${cp.name}, ${cp.city}`} sub={`Principal ${c.myName} · ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`}>
      <SevenTiles d={d} ids={c.campusIds} />
      <div className="grid2">
        <Box title="Needs action"><FlagList c={c} limit={6} /></Box>
        <Box title="Classes today">
          <Table rows={classes} rowKey={(k) => k.id} href={() => "/app/students"} cols={[
            ["Class", (k) => <Who name={k.name} sub={staffOf(d, k.teacherId).name} ink />],
            ["Attendance", (k) => { const ids = d.students.filter((s) => s.classId === k.id).map((s) => s.id); const un = ids.some((id) => d.att[id].endsWith("?")); return un ? <Tag t="Not marked" tone="warn" /> : `${attRate(d, ids, true)}%`; }],
            ["Lesson records", (k) => { const t = staffOf(d, k.teacherId); return <span className="acts"><Bar p={pct(t.lessonsDone, t.lessonsDue)} /> {t.lessonsDone}/{t.lessonsDue}</span>; }],
          ]} />
        </Box>
      </div>
      <CampusCompare d={d} ids={d.campuses.map((x) => x.id)} />
    </Page>
  );
}

export function Campuses({ c }: { c: Ctx }) {
  const { d } = c;
  return (
    <Page title="Campuses" sub="Compare campuses and sections by subject and topic. Patterns are for planning support, not for ranking people.">
      <Box title="Every campus">
        <Table rows={d.campuses} rowKey={(x) => x.id} cols={[
          ["Campus", (x) => <Who name={x.name} sub={x.city} ink />],
          ["Students", (x) => { const m = metrics(d, [x.id]); return `${m.enrolled} of ${m.cap}`; }],
          ["Attendance (month)", (x) => { const p = metrics(d, [x.id]).attMonth; return <span className="acts"><Bar p={p} /> {p}%</span>; }],
          ["Lesson records", (x) => `${metrics(d, [x.id]).lessons}%`],
          ["Fees collected", (x) => `${metrics(d, [x.id]).collected}%`],
          ["Overdue", (x) => rs(metrics(d, [x.id]).overdue)],
          ["Open flags", (x) => metrics(d, [x.id]).flags],
        ]} />
      </Box>
      <CampusCompare d={d} ids={c.campusIds} />
      <Box title="Every class, every test">
        <Table rows={d.assessments.filter((a) => a.stage === "released")} rowKey={(a) => a.id} href={(a) => `/app/exams/${a.id}`} cols={[
          ["Class", (a) => `${klass(d, a.classId).name}, ${campus(d, klass(d, a.classId).campusId).name}`],
          ["Test", (a) => a.title],
          ["Average", (a) => <span className="acts"><Bar p={classAvg(a)} /> {classAvg(a)}%</span>],
          ["Weakest topic", (a) => { const t = a.topics.map((_, i) => topicAvg(a, i)); const i = t.indexOf(Math.min(...t)); return `${a.topics[i].name} (${t[i]}%)`; }],
        ]} />
      </Box>
    </Page>
  );
}

export function Teachers({ c }: { c: Ctx }) {
  const { d } = c;
  const list = d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && c.campusIds.includes(t.campusId!));
  return (
    <Page title="Teachers" sub="Workload and records, so coordinators know where to help. This is not a ranking of teachers.">
      <div className="callout"><Info size={17} /><span>Lesson records count the days a teacher logged what was taught. Pending records show up as flags with an owner and a due date.</span></div>
      <Box>
        <Table rows={list} rowKey={(t) => t.id} cols={[
          ["Teacher", (t) => <Who name={t.name} sub={`${t.title} · ${campus(d, t.campusId!).name}`} />],
          ["Class", (t) => d.classes.filter((k) => k.teacherId === t.id).map((k) => k.name).join(", ")],
          ["Present", (t) => `${t.present} of 20 days`],
          ["Lesson records", (t) => <span className="acts"><Bar p={pct(t.lessonsDone, t.lessonsDue)} /> {t.lessonsDone}/{t.lessonsDue}</span>],
          ["Pending", (t) => t.lessonsDue - t.lessonsDone ? <Tag t={`${t.lessonsDue - t.lessonsDone} pending`} tone="warn" /> : <Tag t="Up to date" tone="ok" />],
          ["Support plans", (t) => d.plans.filter((p) => p.owner === t.name && p.status !== "Closed").length],
        ]} />
      </Box>
    </Page>
  );
}

export function SupportHome({ c }: { c: Ctx }) {
  const { d } = c;
  const plans = plansFor(c);
  const due = plans.filter((p) => p.status !== "Closed" && p.review <= addDays(d.today, 7));
  return (
    <Page title="Support queue" sub="Wellbeing and learning concerns across the network. Records here are restricted and every opening is logged.">
      <div className="tiles">
        <Tile label="Wellbeing concerns open" value={flagsFor(c).filter((f) => f.cat === "Wellbeing" && f.status !== "Resolved" && f.status !== "Dismissed").length} href="/app/flags?cat=Wellbeing" />
        <Tile label="Active support plans" value={plans.filter((p) => p.status === "Active").length} href="/app/plans" />
        <Tile label="Reviews due this week" value={due.length} tone={due.length ? "down" : undefined} href="/app/plans" />
        <Tile label="Restricted records" value={plans.filter((p) => p.restricted).length} note="open to you, the owner and the class teacher" />
      </div>
      <div className="grid2">
        <Box title="Concerns waiting for you"><FlagList c={c} /></Box>
        <Box title="Reviews coming up">
          <Table rows={due} rowKey={(p) => p.id} href={(p) => `/app/plans/${p.id}`} empty="No reviews due this week." cols={[
            ["Child", (p) => d.students.find((s) => s.id === p.studentId)!.name],
            ["Area", (p) => p.area],
            ["Review", (p) => p.review < d.today ? <Tag t={`${nice(p.review)} (late)`} tone="bad" /> : nice(p.review)],
            ["Owner", (p) => p.owner],
          ]} />
        </Box>
      </div>
    </Page>
  );
}
