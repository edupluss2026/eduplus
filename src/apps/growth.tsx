"use client";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft, Bell, BellRing, Bot, CalendarClock, Check, CheckCircle2, Eye, HelpCircle, Home, Info, Lightbulb, PhoneCall, Search, Send, ShieldCheck, Sparkles,
  Target, TrendingDown, Wand2, X,
} from "lucide-react";
import {
  EXPECTED, PERIODS, QUERY_TOPICS, addDays, aiPlan, answerQuery, approvePlan, attRate, autoCover, behind, behindList, campus, inboxFor, klass, mutate, nice, nudge,
  openFlags, passQuery, pct, planNow, principalOf, raiseQuery, rateQuery, routeQuery, sentLog, setCover, staffOf, staffToday, startAiPlan, student, todayMark, todaySlots,
  uid, type BehindRow, type Db, type Request, type Staff,
} from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tag, Tile, Who } from "./kit";
import { canOpenPlan, plansFor, type Ctx } from "./scope";

/* ---------- How it works: every workflow explained in a few steps ---------- */
export const FLOWS: Record<string, { title: string; who: string; steps: [string, string][] }> = {
  reminders: {
    title: "Reminders: who gets told, and how", who: "Principal, coordinator, section head",
    steps: [
      ["You press Remind or pick an action", "Next to a teacher, a class or a child, choose what should happen."],
      ["The right person is told", "Teachers get a note in their app. Parents get it in the app and on WhatsApp. The screen shows who was told."],
      ["It is kept on record", "Every reminder is saved with the date, so you can see it under Who was told."],
      ["It clears itself", "When the teacher does the work, the item leaves your list on its own."],
    ],
  },
  queries: {
    title: "Parent queries: from question to answer", who: "Parents, teachers, principal",
    steps: [
      ["The parent asks in the app", "They pick the child and the topic, and write the question."],
      ["It goes to the right person", "Learning, behaviour and meetings go to the class teacher. Fees go to accounts. Transport and anything else go to the principal."],
      ["The teacher answers", "The teacher replies in the app, or passes it to a colleague. The parent is told at every step, in the app and on WhatsApp."],
      ["Late answers go up", "If there is no answer within the set days, the principal gets a red flag. The parent rates the answer once it is closed."],
    ],
  },
  cover: {
    title: "Classes without a teacher", who: "Principal, coordinator, head office",
    steps: [
      ["A teacher is away", "Approved leave, or marked absent in the morning, empties their periods straight away."],
      ["The board shows the gaps", "Red periods have no teacher. The current period is highlighted, so the urgent ones are first."],
      ["Cover is assigned", "One button picks the free teacher with the lightest day for each gap. You can change any choice."],
      ["The cover teacher is told", "They get the class, period and subject in their app. The gap turns green."],
    ],
  },
  homework: {
    title: "Homework: set, done, checked", who: "Teachers, principal, coordinator",
    steps: [
      ["The teacher sets homework", "In My class > Homework, with a due date. Parents see it at once."],
      ["Children hand it in", "The teacher marks who did it. Two missed in a row raises a red flag and the parent is told."],
      ["The teacher checks it", "Mark checked when it is marked. If it is not checked within the set days, the teacher gets an automatic alert."],
      ["The principal sees everything", "The homework board shows what is waiting, what is late and who was reminded, for every class."],
    ],
  },
  behind: {
    title: "A child falling behind", who: "Teacher, section head",
    steps: [
      ["Evidence from class", "Test marks, homework, attendance, participation and behaviour notes are recorded as part of the day."],
      ["The app compares", "Each child's results are set against the expected level, and the likely reasons are listed with their evidence."],
      ["A plan in one click", "The teacher gets a suggested plan: targets, activities, strategies and a review date. The section head approves it."],
      ["Did it help?", "On the review date the new result is compared with the start and the target. Continue, change or close."],
    ],
  },
  curriculum: {
    title: "Curriculum and milestones", who: "Teachers, section head, academic coordinator",
    steps: [
      ["One shared scheme of work", "Each grade has its objectives for every subject, with the week each one is taught."],
      ["Teachers mark what is taught", "From the day plan or the curriculum screen, in one tap."],
      ["Children are assessed on each one", "Not yet, emerging or achieved, child by child, from Observe."],
      ["Gaps show up early", "Classes behind the scheme of work go to the coordinator, who reminds the teacher."],
    ],
  },
  observe: {
    title: "Observing and assessing children", who: "Teachers",
    steps: [
      ["Tap as you teach", "Move each child along an objective: not yet, emerging, achieved."],
      ["Add a quick note", "An observation, an achievement or a concern, linked to the objective."],
      ["Share the good news", "Tick share and the parent gets the note in the app and on WhatsApp."],
      ["It feeds the analysis", "Objectives a child is not yet secure on show as a reason in Falling behind."],
    ],
  },
  dayplan: {
    title: "A flexible day plan", who: "Teachers",
    steps: [
      ["Your lessons for today", "Taken from the timetable, after cover and leave."],
      ["The focus comes from the plan", "This week's lesson plan gives each lesson its objective."],
      ["Choose how to teach it", "Whole class, groups or individual work. Groups are suggested from what you observed."],
      ["Record what happened", "Done, partly or moved, with a note. Mark the objective taught when it is."],
    ],
  },
  lessonplans: {
    title: "Weekly lesson plans", who: "Teachers, section head, academic coordinator",
    steps: [
      ["A first draft in one click", "Objectives, success criteria, activities and groups come from the curriculum and your class records."],
      ["Edit and submit", "Change anything, then submit. Middle section plans go to the section head; others to the academic coordinator."],
      ["Approve or return", "The reviewer approves, or returns it with a comment. The teacher is told either way."],
      ["Reflect after teaching", "A short reflection on what worked feeds next week's plan."],
    ],
  },
  supplies: {
    title: "Supplies and the stock room", who: "Teachers, academic coordinator, principal",
    steps: [
      ["The teacher asks", "Pick the items and quantities. The app shows what is in stock."],
      ["The coordinator checks the stock room", "If everything is there, issue it. If not, order what is missing."],
      ["The principal approves purchases", "Each order shows the items, the cost and who it is for."],
      ["Everyone is told", "The teacher hears when supplies are ready. Low stock raises a flag for the coordinator."],
    ],
  },
  flags: {
    title: "Red flags", who: "Everyone with a list",
    steps: [
      ["The app notices", "Rules in Settings watch the records: absences, missed homework, falling results, late queries and more."],
      ["An owner is set", "Each flag has one owner and a due date. The owner is told in their app."],
      ["Someone decides", "The owner records what will happen. People who need to know are told."],
      ["Late flags go up", "A flag past its date moves up to head office."],
    ],
  },
};
export function HowItWorks({ flow, open }: { flow: keyof typeof FLOWS; open?: boolean }) {
  const f = FLOWS[flow];
  return (
    <details className="how" open={open}>
      <summary><HelpCircle size={17} /> <span>How this works</span></summary>
      <ol className="how-steps">{f.steps.map(([t, x], i) => <li key={t}><i>{i + 1}</i><b>{t}</b><span>{x}</span></li>)}</ol>
    </details>
  );
}
export function Guide() {
  return (
    <Page title="How it works" sub="Each workflow in four steps: who does what, and who is told.">
      <div className="guide">{Object.entries(FLOWS).map(([k, f]) => (
        <section key={k} className="guide-c">
          <h2>{f.title}</h2><small>{f.who}</small>
          <ol className="how-steps">{f.steps.map(([t, x], i) => <li key={t}><i>{i + 1}</i><b>{t}</b><span>{x}</span></li>)}</ol>
        </section>
      ))}</div>
    </Page>
  );
}

/* ---------- A small to-do list (same look as the principal's) ---------- */
export type Item = { key: string; tone: "bad" | "warn" | "ok"; title: ReactNode; sub?: ReactNode; act?: ReactNode };
export const Todo = ({ items, empty }: { items: Item[]; empty: string }) => !items.length
  ? <div className="today-clear"><CheckCircle2 size={22} /><b>{empty}</b></div>
  : <ul className="todo">{items.map((i) => <li key={i.key} className={`todo-${i.tone}`}><span className="todo-dot" aria-hidden /><div className="todo-main"><b>{i.title}</b>{i.sub && <small>{i.sub}</small>}</div>{i.act && <div className="todo-act">{i.act}</div>}</li>)}</ul>;
export const Told = ({ text }: { text: string }) => <p className="told"><Send size={13} /> {text}</p>;

/* ---------- Falling behind ---------- */
const LEVEL_TONE = { "Falling behind": "bad", Watch: "warn", "On track": "ok" } as const;
export function FallingBehind({ c }: { c: Ctx }) {
  const { d } = c;
  const rows = useMemo(() => behindList(d, c.studentIds), [d, c.studentIds]);
  const [tab, setTab] = useState<"Falling behind" | "Watch">("Falling behind");
  const shown = rows.filter((r) => r.level === tab);
  const planOf = (sid: string) => d.plans.find((p) => p.studentId === sid && p.status !== "Closed");
  return (
    <Page title="Falling behind" sub={`Children below the expected level of ${EXPECTED}%. Each has the likely reasons and a suggested plan.`}>
      <HowItWorks flow="behind" />
      <div className="tiles">
        <Tile label="Falling behind" value={rows.filter((r) => r.level === "Falling behind").length} tone="down" note="more than 12 points below" />
        <Tile label="Watch" value={rows.filter((r) => r.level === "Watch").length} note="just below expected" />
        <Tile label="With a plan" value={rows.filter((r) => planOf(r.s.id)).length} note={`of ${rows.length}`} />
        <Tile label="Plans waiting for approval" value={d.plans.filter((p) => p.source === "AI" && !p.approvedBy && p.status !== "Closed" && c.studentIds.has(p.studentId)).length} />
      </div>
      <div className="seg-tabs">{(["Falling behind", "Watch"] as const).map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t} <em>{rows.filter((r) => r.level === t).length}</em></button>)}</div>
      {!shown.length && <div className="today-clear"><CheckCircle2 size={22} /><b>No children here. Everyone is at or near the expected level.</b></div>}
      <div className="kid-grid">{shown.slice(0, 40).map((r) => {
        const p = planOf(r.s.id);
        return (
          <Link key={r.s.id} href={`/app/behind/${r.s.id}`} className={`kid-c kid-${LEVEL_TONE[r.level]}`}>
            <div className="kid-top"><span className="av">{r.s.name.split(" ").map((x) => x[0]).join("")}</span><span><b>{r.s.name}</b><small>{klass(d, r.s.classId).name}</small></span><Tag t={r.level} tone={LEVEL_TONE[r.level]} /></div>
            <div className="kid-score"><b>{r.avg}%</b><span>{`expected ${EXPECTED}%`}</span></div>
            <Bar p={r.avg} />
            <p className="kid-why"><Lightbulb size={14} /> <span>{r.reasons[0]?.title ?? "Below the expected level"}</span></p>
            <span className="kid-plan">{p ? <Tag t={p.approvedBy ? "Plan approved" : "Plan started"} tone={p.approvedBy ? "ok" : "info"} /> : <Tag t="No plan yet" tone="plain" />}</span>
          </Link>
        );
      })}</div>
    </Page>
  );
}

function Chart({ b }: { b: BehindRow }) {
  const pts = b.tests;
  if (pts.length < 2) return <p className="empty">Needs two tests to draw a line.</p>;
  const W = 520, H = 180, P = 28;
  const x = (i: number) => P + (i * (W - 2 * P)) / (pts.length - 1);
  const y = (v: number) => H - P - (v / 100) * (H - 2 * P);
  const line = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Results over time">
      {[0, 50, 100].map((v) => <g key={v}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} className="ch-grid" /><text x={4} y={y(v) + 4} className="ch-t">{v}</text></g>)}
      <line x1={P} x2={W - P} y1={y(EXPECTED)} y2={y(EXPECTED)} className="ch-exp" />
      <path d={line(pts.map((t) => t.classPct))} className="ch-class" />
      <path d={line(pts.map((t) => t.pct))} className="ch-kid" />
      {pts.map((t, i) => <g key={i}><circle cx={x(i)} cy={y(t.pct)} r={5} className="ch-dot" /><text x={x(i)} y={H - 6} textAnchor="middle" className="ch-t">{t.subject}</text></g>)}
    </svg>
  );
}

export function BehindDetail({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const s = student(d, id);
  const [view, setView] = useState<"teacher" | "section">(c.role === "teacher" ? "teacher" : "section");
  const [done, setDone] = useState("");
  if (!s || !c.studentIds.has(s.id)) return <Page title="Not available"><Box><p className="muted">This child is not in your classes.</p></Box></Page>;
  const b = behind(d, s);
  const p = aiPlan(d, b);
  const plan = d.plans.find((x) => x.studentId === s.id && x.status !== "Closed");
  const t = staffOf(d, klass(d, s.classId).teacherId);
  const first = s.name.split(" ")[0];
  const canApprove = (c.role === "section" || c.role === "principal") && plan && !plan.approvedBy && plan.source === "AI";
  const act = (what: string, fn: (x: Db) => void, told: string) => { mutate(fn); setDone(`${what}. Told: ${told}.`); };
  return (
    <Page title={s.name} sub={<>{klass(d, s.classId).name} · class teacher {t.name}</>} actions={<Link className="b-btn line" href="/app/behind"><ArrowLeft size={16} /> All children</Link>}>
      <div className="hero-kid">
        <span className="av big">{s.name.split(" ").map((x) => x[0]).join("")}</span>
        <div><Tag t={b.level} tone={LEVEL_TONE[b.level]} /><b>{b.avg}% <small>{`expected ${EXPECTED}%`}</small></b><Bar p={b.avg} /></div>
        <div className="seg-tabs">
          <button className={view === "teacher" ? "on" : ""} onClick={() => setView("teacher")}>Teacher view: learning plan</button>
          <button className={view === "section" ? "on" : ""} onClick={() => setView("section")}>Section head view: full analysis</button>
        </div>
      </div>
      {done && <Told text={done} />}
      {view === "teacher" ? (
        <>
          <div className="ai-note"><Sparkles size={18} /><div><b>AI summary</b><p>{p.summary}</p></div></div>
          <div className="grid22">
            <Box title={<span className="acts"><TrendingDown size={18} /> Current progress</span>}>
              {b.subjects.map((x) => <div key={x.name} className="prog"><span>{x.name}</span><Bar p={x.pct} /><b>{x.pct}%</b></div>)}
              <p className="tiny muted">{`The line to beat is ${EXPECTED}%. Every mark was checked by a teacher.`}</p>
            </Box>
            <Box title={<span className="acts"><Target size={18} /> Target skills</span>}>
              {p.targets.length ? p.targets.map((x) => <div key={x.topic} className="target"><b>{x.topic}</b><small>{x.subject}</small><span>{`${x.now}% now`} <ArrowLeft size={12} className="flip" /> {`${x.goal}% by ${nice(p.review)}`}</span></div>) : <p className="empty">No single weak topic. Work on general practice.</p>}
            </Box>
            <Box title={<span className="acts"><Lightbulb size={18} /> Suggested activities</span>}>
              <ul className="ticks">{p.activities.map((a) => <li key={a.text}><Check size={15} /> {a.text}</li>)}</ul>
            </Box>
            <Box title={<span className="acts"><ShieldCheck size={18} /> Teaching strategies</span>}>
              <ul className="ticks">{p.strategies.map((x) => <li key={x}><Check size={15} /> {x}</li>)}</ul>
              <p className="callout warm"><Home size={16} /><span>{p.home}</span></p>
            </Box>
          </div>
          <Box title={<span className="acts"><CalendarClock size={18} /> Review and next step</span>}>
            {plan ? (
              <div className="acts"><Tag t={plan.approvedBy ? `Approved by ${plan.approvedBy}` : "Waiting for the section head"} tone={plan.approvedBy ? "ok" : "info"} /><span className="small">{`Plan running since ${nice(plan.start)}. Review on ${nice(plan.review)}.`}</span><Link className="b-btn line sm" href={`/app/plans/${plan.id}`}>Open the plan</Link></div>
            ) : (
              <>
                <p className="small">{`Review on ${nice(p.review, { weekday: "long", day: "numeric", month: "long" })}: the next result in ${p.targets[0]?.topic ?? "class"} is compared with today's ${p.targets[0]?.now ?? b.avg}%.`}</p>
                {(c.role === "teacher" || c.role === "section" || c.role === "principal") && <div className="acts">
                  <Btn kind="pulse" onClick={() => { startAiPlan(s.id, c.role === "teacher" ? c.myName : t.name); setDone(`Plan started. Told: the section head (app), ${first}'s parents (app and WhatsApp)`); }}><Sparkles size={15} /> Start this plan</Btn>
                  <span className="tiny muted">You can change any part of it after.</span>
                </div>}
              </>
            )}
          </Box>
        </>
      ) : (
        <>
          <div className="tiles">
            <Tile label="Average" value={`${b.avg}%`} note={`expected ${EXPECTED}%`} tone={b.avg < EXPECTED ? "down" : undefined} />
            <Tile label="Attendance" value={`${b.att}%`} note="last 20 days" tone={b.att < 90 ? "down" : undefined} />
            <Tile label="Homework done" value={`${b.hw.done} of ${b.hw.due}`} tone={b.hw.due && b.hw.done / b.hw.due < 0.75 ? "down" : undefined} />
            <Tile label="Participation" value={`${b.participation}%`} note="learning goals met" />
            <Tile label="Behaviour notes" value={b.concerns} note="last 30 days" tone={b.concerns >= 3 ? "down" : undefined} />
          </div>
          <div className="grid22">
            <Box title="Progress over time">
              <Chart b={b} />
              <p className="legend"><i className="k" /> {first} <i className="c" /> Class average <i className="e" /> Expected</p>
            </Box>
            <Box title="Where the gaps are">
              <Table rows={b.topics.slice(0, 6)} rowKey={(x) => x.subject + x.topic} cols={[
                ["Topic", (x) => <span><b>{x.topic}</b><br /><span className="tiny muted">{x.subject}</span></span>],
                [first, (x) => `${x.pct}%`], ["Class", (x) => `${x.classPct}%`],
                ["Gap", (x) => <Tag t={`${x.pct - x.classPct > 0 ? "+" : ""}${x.pct - x.classPct}`} tone={x.classPct - x.pct >= 15 ? "bad" : x.classPct - x.pct >= 5 ? "warn" : "ok"} />],
              ]} />
            </Box>
            <Box title="Attendance, last 20 days">
              <div className="dots-row">{(d.att[s.id] ?? "").split("").map((m, i) => <i key={i} className={`m-${m === "?" ? "q" : m}`} title={m} />)}</div>
              <p className="tiny muted">Green present · yellow late · red absent · grey not marked yet</p>
            </Box>
            <Box title={<span className="acts"><Sparkles size={18} /> Possible reasons</span>}>
              {b.reasons.map((r) => <div key={r.key} className="reason"><Tag t={r.weight} tone={r.weight === "High" ? "bad" : r.weight === "Medium" ? "warn" : "plain"} /><span><b>{r.title}</b><small>{r.evidence}</small></span></div>)}
              <p className="tiny muted">Suggested from the records. A teacher confirms before anyone acts.</p>
            </Box>
          </div>
          <div className="ai-note"><Sparkles size={18} /><div><b>AI recommendation</b><p>{p.summary}</p><p>{`Start with: ${p.activities[0]?.text ?? "Short daily practice"}. Then: ${p.strategies[0]}. Review on ${nice(p.review)}.`}</p></div></div>
          <Box title="Next actions">
            <div className="next-acts">
              {plan ? (canApprove
                ? <Btn kind="ok" onClick={() => { approvePlan(plan.id, c.myName); setDone(`Plan approved. Told: ${plan.owner} (app)`); }}><CheckCircle2 size={15} /> Approve the plan</Btn>
                : <Link className="b-btn line" href={`/app/plans/${plan.id}`}>Open the plan{plan.approvedBy ? " (approved)" : ""}</Link>)
                : <Btn kind="pulse" onClick={() => act("Asked the teacher to start a plan", (x) => { x.nudges.unshift({ id: uid(), staffId: t.id, by: c.myName, text: `Please start a learning plan for ${s.name}. The suggested plan is ready in Falling behind.`, at: x.today }); }, `${t.name} (app)`)}><Sparkles size={15} /> {`Ask ${t.name.split(" ")[0]} to start the plan`}</Btn>}
              <Btn onClick={() => act("Meeting requested", (x) => { x.notices.unshift({ id: uid(), parentId: s.parentId, text: `The school would like to meet you about ${first}'s progress this week. Please book a slot in the app.`, at: x.today, kind: "School" }); }, `${d.parents.find((pp) => pp.id === s.parentId)?.name} (app and WhatsApp)`)}><PhoneCall size={15} /> Meet the parents</Btn>
              <Link className="b-btn line" href="/app/records#observe"><Eye size={15} /> Observe a lesson</Link>
              <Btn onClick={() => act("Remedial class suggested", (x) => { x.nudges.unshift({ id: uid(), staffId: t.id, by: c.myName, text: `Add ${s.name} to a remedial class for ${p.targets[0]?.topic.toLowerCase() ?? "the weak topics"} this week.`, at: x.today }); }, `${t.name} (app)`)}>Add to a remedial class</Btn>
            </div>
          </Box>
        </>
      )}
    </Page>
  );
}

/* ---------- Section head: today ---------- */
export function SectionToday({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const rows = behindList(d, c.studentIds);
  const fb = rows.filter((r) => r.level === "Falling behind");
  const plans = plansFor(c).filter((p) => p.status !== "Closed" && canOpenPlan(c, p));
  const waiting = plans.filter((p) => p.source === "AI" && !p.approvedBy);
  const reviews = plans.filter((p) => p.review <= addDays(d.today, 3));
  const noPlan = fb.filter((r) => !plans.some((p) => p.studentId === r.s.id));
  const flags = openFlags(d).filter((f) => f.studentId && c.studentIds.has(f.studentId) && ["Academic", "Homework", "Behaviour"].includes(f.cat)).slice(0, 4);
  const items: Item[] = [
    ...waiting.map((p) => ({ key: p.id, tone: "warn" as const, title: `Approve the learning plan for ${student(d, p.studentId)!.name}`, sub: `${p.owner} · ${p.gap} · review ${nice(p.review)}`, act: <><Btn kind="ok" sm onClick={() => approvePlan(p.id, c.myName)}><Check size={14} /> Approve</Btn><Link className="b-btn line sm" href={`/app/behind/${p.studentId}`}>Open</Link></> })),
    ...noPlan.slice(0, 4).map((r) => { const t = staffOf(d, klass(d, r.s.classId).teacherId); const asked = d.nudges.some((n) => n.staffId === t.id && n.at === d.today && n.text.includes(r.s.name)); return { key: r.s.id, tone: "bad" as const, title: `${r.s.name} is falling behind, with no plan yet`, sub: `${klass(d, r.s.classId).name} · ${r.avg}% · ${r.reasons[0]?.title ?? ""}`, act: <>{asked ? <Tag t="Asked" tone="info" /> : <Btn sm onClick={() => nudge(t.id, c.myName, `Please start a learning plan for ${r.s.name}. The suggested plan is ready in Falling behind.`)}><BellRing size={14} /> Ask {t.name.split(" ")[0]}</Btn>}<Link className="b-btn line sm" href={`/app/behind/${r.s.id}`}>Analysis</Link></> }; }),
    ...reviews.map((p) => ({ key: `rv-${p.id}`, tone: (p.review < d.today ? "bad" : "warn") as "bad" | "warn", title: `Review due: ${student(d, p.studentId)!.name}, ${p.area}`, sub: `${nice(p.review)} · did the plan help?`, act: <Link className="b-btn line sm" href={`/app/plans/${p.id}`}>Review</Link> })),
    ...flags.map((f) => ({ key: f.id, tone: "warn" as const, title: f.title, sub: `${f.cat} · ${f.owner}`, act: <Link className="b-btn line sm" href={`/app/flags/${f.id}`}>Open</Link> })),
  ];
  const cls = d.classes.filter((k) => c.classIds.includes(k.id));
  return (
    <Page title={`Aaj, ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`} sub={`${me.title}: ${cls.map((k) => k.name).join(", ")}, ${campus(d, me.campusId!).name}.`}>
      <div className="strip">
        <div><small>Falling behind</small><b className={fb.length ? "bad-t" : "ok-t"}>{fb.length}</b></div>
        <div><small>Plans to approve</small><b>{waiting.length}</b></div>
        <div><small>Reviews this week</small><b>{reviews.length}</b></div>
        <div><small>Children present</small><b>{attRate(d, [...c.studentIds].filter((x) => todayMark(d, x) !== "?"), true) || "—"}%</b></div>
      </div>
      <Box title="Needs you now"><Todo items={items} empty="All clear. Every child below the line has a plan." /></Box>
      <Box title="Your classes">
        <div className="class-cards">{cls.map((k) => {
          const ids = d.students.filter((s) => s.classId === k.id).map((s) => s.id);
          const kb = rows.filter((r) => r.s.classId === k.id);
          const avg = Math.round(ids.map((x) => behind(d, student(d, x)!).avg).reduce((a, b) => a + b, 0) / (ids.length || 1));
          return (
            <Link key={k.id} href="/app/behind" className="class-c">
              <b>{k.name}</b><small>{staffOf(d, k.teacherId).name}</small>
              <div className="class-n"><span><em>{avg}%</em>average</span><span><em>{attRate(d, ids)}%</em>attendance</span><span><em className={kb.length ? "bad-t" : ""}>{kb.length}</em>below the line</span></div>
            </Link>
          );
        })}</div>
      </Box>
    </Page>
  );
}

/* ---------- Cover board: classes without a teacher, live ---------- */
/* The period running now. Outside school hours the board shows the start of the day, so it reads the same whenever it is opened. */
const nowPeriod = () => { const n = new Date(); const m = n.getHours() * 60 + n.getMinutes(); if (m < 8 * 60 || m >= 12 * 60 + 45) return 0; let p = 0; PERIODS.forEach((t, i) => { const [h, mm] = t.split(":").map(Number); if (m >= h * 60 + mm) p = i; }); return p; };
export function CoverBoard({ c }: { c: Ctx }) {
  const { d } = c;
  const [cid, setCid] = useState(c.campusIds[0]);
  const slots = todaySlots(d, cid);
  const now = nowPeriod();
  const teachers = d.staff.filter((t) => t.campusId === cid && (t.role === "teacher" || t.role === "montessori"));
  const away = teachers.filter((t) => slots.some((s) => s.teacherId === t.id && s.away));
  const gaps = slots.filter((s) => s.away && !s.cover);
  const urgent = gaps.filter((s) => s.period <= now + 1).sort((a, b) => a.period - b.period);
  const covered = slots.filter((s) => s.away && s.cover);
  const cls = d.classes.filter((k) => k.campusId === cid);
  const free = (period: number) => teachers.filter((t) => !away.includes(t) && !slots.some((s) => s.period === period && s.teaching === t.id) && t.role === "teacher");
  const reason = (t: Staff) => d.leaves.find((l) => l.staffId === t.id && l.date === d.today && l.status === "Approved")?.reason ?? (staffToday(d, t.id) === "A" ? "Marked absent this morning" : "Away");
  return (
    <Page title="Cover board" sub={`${campus(d, cid).name}, live. Now: period ${now + 1} (${PERIODS[now]}).`} actions={<>
      {c.campusIds.length > 1 && <select className="sel" value={cid} onChange={(e) => setCid(e.target.value)}>{c.campusIds.map((x) => <option key={x} value={x}>{campus(d, x).name}</option>)}</select>}
      {gaps.length > 0 && c.role !== "office" && <Btn kind="pulse" onClick={() => autoCover(cid, c.myName)}><Wand2 size={15} /> {`Cover all ${gaps.length}`}</Btn>}
    </>}>
      <HowItWorks flow="cover" />
      <div className="tiles">
        <Tile label="Teachers away" value={away.length} note={away.map((t) => t.name.split(" ")[0]).join(", ") || "none"} />
        <Tile label="Periods without a teacher" value={gaps.length} tone={gaps.length ? "down" : undefined} note={gaps.length ? "need cover" : "all covered"} />
        <Tile label="Covered by a substitute" value={covered.length} />
        <Tile label="Need attention now" value={urgent.length} tone={urgent.length ? "down" : undefined} note="this period or the next" />
      </div>
      {urgent.length > 0 && (
        <Box title="Needs attention now">
          <Todo empty="" items={urgent.map((s) => ({
            key: `${s.classId}|${s.period}`, tone: s.period <= now ? "bad" : "warn",
            title: `${klass(d, s.classId).name}, period ${s.period + 1} (${PERIODS[s.period]}): no teacher`, sub: `${s.subject} · ${staffOf(d, s.teacherId!).name} is away`,
            act: c.role === "office" ? <Tag t="Campus to act" tone="warn" /> : <select className="sel" value="" onChange={(e) => e.target.value && setCover(`${s.classId}|${s.period}`, e.target.value)}><option value="">Give to…</option>{free(s.period).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>,
          }))} />
        </Box>
      )}
      <Box title="Today, period by period">
        <div className="board-wrap"><table className="board">
          <thead><tr><th>Class</th>{PERIODS.map((p, i) => <th key={p} className={i === now ? "now" : ""}>{i + 1}<small>{p}</small></th>)}</tr></thead>
          <tbody>{cls.map((k) => <tr key={k.id}><th>{k.name}</th>{PERIODS.map((_, i) => {
            const s = slots.find((x) => x.classId === k.id && x.period === i);
            if (!s) return <td key={i} />;
            const st = !s.teacherId ? "act" : s.away ? (s.cover ? "cov" : "gap") : "ok";
            return <td key={i} className={`b-${st} ${i === now ? "now" : ""}`}><b>{s.subject}</b><small>{st === "gap" ? "No teacher" : st === "cov" ? `Cover: ${staffOf(d, s.cover!).name}` : s.teacherId ? staffOf(d, s.teaching!).name : ""}</small></td>;
          })}</tr>)}</tbody>
        </table></div>
        <p className="legend"><i className="ok" /> Teacher in class <i className="cov" /> Covered by a substitute <i className="gap" /> No teacher <i className="act" /> Library, games or lab</p>
      </Box>
      {away.length > 0 && (
        <Box title="Who is away">
          <Table rows={away} rowKey={(t) => t.id} cols={[
            ["Teacher", (t) => <Who name={t.name} sub={t.title} />], ["Why", reason],
            ["Periods", (t) => slots.filter((s) => s.teacherId === t.id).length],
            ["Covered", (t) => { const mine = slots.filter((s) => s.teacherId === t.id); const n = mine.filter((s) => s.cover).length; return <Tag t={`${n} of ${mine.length}`} tone={n === mine.length ? "ok" : "bad"} />; }],
          ]} />
        </Box>
      )}
    </Page>
  );
}

/* ---------- Homework board ---------- */
export function HomeworkBoard({ c }: { c: Ctx }) {
  const { d } = c;
  const [cid, setCid] = useState(c.campusIds.length > 1 ? "" : c.campusIds[0]);
  const cls = d.classes.filter((k) => k.grade !== "M1" && c.classIds.includes(k.id) && (!cid || k.campusId === cid));
  const lim = addDays(d.today, -d.rules.checkDays);
  const rows = cls.map((k) => {
    const hw = d.homework.filter((h) => h.classId === k.id);
    const past = hw.filter((h) => h.due < d.today);
    const waiting = past.filter((h) => !h.checked);
    const late = waiting.filter((h) => h.due < lim);
    const subs = past.flatMap((h) => Object.values(h.subs));
    const t = staffOf(d, k.teacherId);
    const alert = d.nudges.find((n) => n.staffId === t.id && /homework|check/i.test(n.text));
    return { k, t, set: hw.filter((h) => h.set >= addDays(d.today, -7)).length, waiting, late, done: pct(subs.filter((x) => x === "done" || x === "late").length, subs.length), alert };
  });
  const lateAll = rows.flatMap((r) => r.late.map((h) => ({ h, r })));
  const missers = new Set(openFlags(d).filter((f) => f.cat === "Homework" && f.studentId && c.studentIds.has(f.studentId)).map((f) => f.studentId)).size;
  const past = rows.reduce((a, r) => a + d.homework.filter((h) => h.classId === r.k.id && h.due < d.today).length, 0);
  const onTime = past ? pct(past - rows.reduce((a, r) => a + r.waiting.length, 0), past) : 100;
  return (
    <Page title="Homework board" sub="What was set, what is waiting to be checked, and who was reminded, for every class." actions={c.campusIds.length > 1 && <select className="sel" value={cid} onChange={(e) => setCid(e.target.value)}><option value="">All campuses</option>{c.campusIds.map((x) => <option key={x} value={x}>{campus(d, x).name}</option>)}</select>}>
      <HowItWorks flow="homework" />
      <div className="tiles">
        <Tile label="Set this week" value={rows.reduce((a, r) => a + r.set, 0)} />
        <Tile label="Checked" value={`${onTime}%`} note="of homework past its due date" />
        <Tile label="Waiting to be checked" value={rows.reduce((a, r) => a + r.waiting.length, 0)} />
        <Tile label="Past the checking deadline" value={lateAll.length} tone={lateAll.length ? "down" : undefined} note={`more than ${d.rules.checkDays} days`} />
        <Tile label="Children missing homework" value={missers} note="2 or more in a row" href="/app/flags?cat=Homework" />
      </div>
      {lateAll.length > 0 && (
        <Box title="Past the checking deadline">
          <p className="small muted">Teachers get an automatic alert the day homework passes its checking deadline. You can remind them again.</p>
          <Todo empty="" items={lateAll.map(({ h, r }) => {
            const sent = d.nudges.some((n) => n.staffId === r.t.id && n.at === d.today && n.text.includes(h.title));
            return { key: h.id, tone: "bad", title: `${r.k.name}, ${h.subject}: ${h.title}`, sub: `${r.t.name} · due ${nice(h.due)} · ${Math.round((new Date(d.today).getTime() - new Date(h.due).getTime()) / 864e5)} days ago`, act: sent ? <Tag t="Reminded today" tone="info" /> : <Btn sm onClick={() => nudge(r.t.id, c.myName, `Please check "${h.title}" for ${r.k.name} today.`)}><BellRing size={14} /> Remind</Btn> };
          })} />
        </Box>
      )}
      <Box title="Every class">
        <Table rows={rows} rowKey={(r) => r.k.id} cols={[
          ["Class", (r) => <span><b>{r.k.name}</b><br /><span className="tiny muted">{campus(d, r.k.campusId).name}</span></span>],
          ["Teacher", (r) => r.t.name],
          ["Set this week", (r) => r.set],
          ["Handed in", (r) => <span className="acts"><Bar p={r.done} /> {r.done}%</span>],
          ["Waiting to check", (r) => r.waiting.length ? <Tag t={`${r.waiting.length}`} tone={r.late.length ? "bad" : "warn"} /> : <Tag t="None" tone="ok" />],
          ["Last alert", (r) => r.alert ? <span className="tiny">{nice(r.alert.at)} · {r.alert.by}</span> : <span className="tiny muted">None</span>],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- Who was told ---------- */
export function SentPage({ c }: { c: Ctx }) {
  const { d } = c;
  const all = sentLog(d, c.campusIds);
  const [who, setWho] = useState<"All" | "Parents" | "Staff">("All");
  const [q, setQ] = useState("");
  const rows = all.filter((x) => (who === "All" || (who === "Parents" ? x.toRole === "Parent" : x.toRole !== "Parent")) && (!q || (x.to + x.text).toLowerCase().includes(q.toLowerCase())));
  return (
    <Page title="Who was told" sub="Every reminder and alert the school sent, to whom, and how. Nothing is sent without being kept here.">
      <HowItWorks flow="reminders" />
      <div className="tiles">
        <Tile label="Sent today" value={all.filter((x) => x.at === d.today).length} />
        <Tile label="To parents" value={all.filter((x) => x.toRole === "Parent").length} note="app and WhatsApp" />
        <Tile label="To staff" value={all.filter((x) => x.toRole !== "Parent").length} note="in their app" />
        <Tile label="WhatsApp failed" value={all.filter((x) => x.channels.some((ch) => ch.includes("failed"))).length} note="number may be wrong" />
      </div>
      <div className="acts">
        <div className="seg-tabs">{(["All", "Parents", "Staff"] as const).map((t) => <button key={t} className={who === t ? "on" : ""} onClick={() => setWho(t)}>{t}</button>)}</div>
        <label className="search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name or message" /></label>
      </div>
      <Box>
        <Table rows={rows.slice(0, 80)} rowKey={(x) => x.id} empty="Nothing sent yet." cols={[
          ["When", (x) => nice(x.at)],
          ["To", (x) => <Who name={x.to} sub={x.toRole} />],
          ["Message", (x) => <span className="small">{x.text}</span>],
          ["How", (x) => <span className="acts">{x.channels.map((ch) => <Tag key={ch} t={ch} tone={ch.includes("failed") ? "bad" : ch === "WhatsApp" ? "ok" : "info"} />)}</span>],
        ]} />
      </Box>
    </Page>
  );
}
export function InboxPage({ c }: { c: Ctx }) {
  const { d } = c;
  const list = inboxFor(d, c.role, c.s.id);
  return (
    <Page title="Notifications" sub="Everything the school sent you, newest first.">
      <Box>
        {!list.length && <p className="empty">Nothing yet.</p>}
        <div className="list">{list.slice(0, 60).map((n) => <div key={n.id} className="item"><span className="ic"><Bell size={16} /></span><span className="grow"><b>{n.text}</b><small>{nice(n.at)} · {n.from}</small></span></div>)}</div>
      </Box>
    </Page>
  );
}

/* ---------- Parent queries: one clear flow ---------- */
const STEPS = (q: Request) => [["Sent", true], [`With ${q.owner.split(" ")[0]}`, true], ["Answered", q.replies.length > 0], ["Closed", q.status === "Resolved"]] as [string, boolean][];
const Tracker = ({ q }: { q: Request }) => <ol className="tracker">{STEPS(q).map(([l, on], i) => <li key={i} className={on ? "on" : ""}><i>{on ? <Check size={12} /> : i + 1}</i>{l}</li>)}</ol>;
const Trail = ({ q }: { q: Request }) => <ul className="trail">{(q.trail ?? []).map((x, i) => <li key={i}><small>{nice(x.at)}</small>{x.text}</li>)}</ul>;

export function QueryDesk({ c }: { c: Ctx }) {
  const { d } = c;
  const mineOnly = c.role === "teacher" || c.role === "accounts" || c.role === "montessori";
  const list = d.requests.filter((r) => c.campusIds.includes(r.campusId) && (mineOnly ? r.owner === c.myName || r.from === c.myName : c.role === "section" ? r.owner === c.myName || (!!r.studentId && c.studentIds.has(r.studentId)) : true));
  const [tab, setTab] = useState<"Waiting" | "Answered" | "All">("Waiting");
  const [open, setOpen] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState("");
  const shown = list.filter((r) => tab === "All" || (tab === "Waiting" ? r.status !== "Resolved" : r.status === "Resolved")).sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
  const r = list.find((x) => x.id === open);
  const colleagues = r ? d.staff.filter((t) => t.campusId === r.campusId || t.role === "accounts").filter((t) => t.name !== r.owner && t.role !== "office") : [];
  const parent = r?.studentId ? d.parents.find((p) => p.id === student(d, r.studentId!)?.parentId) : undefined;
  if (r) return (
    <Page title={r.subject} sub={<>{r.from} · {r.kind}</>} actions={<button className="b-btn line" onClick={() => { setOpen(null); setMsg(""); }}><ArrowLeft size={16} /> All queries</button>}>
      <Tracker q={r} />
      {msg && <Told text={msg} />}
      <div className="grid2">
        <Box title="The query" action={<Tag t={r.status} />}>
          <p>{r.text || "No details given."}</p>
          <div className="kv"><span>With</span><b>{r.owner}</b></div>
          <div className="kv"><span>Answer by</span><b className={r.due < d.today && r.status !== "Resolved" ? "bad-t" : ""}>{nice(r.due)}{r.due < d.today && r.status !== "Resolved" ? " (late)" : ""}</b></div>
          {r.rating && <div className="kv"><span>Parent rating</span><b>{r.rating} of 5</b></div>}
          <h3 className="mini-h">What happened so far</h3>
          <Trail q={r} />
        </Box>
        <Box title="Answer">
          <div className="chat">{r.replies.map((x, i) => <p key={i} className="me">{x.text}<small>{x.by} · {nice(x.at)}</small></p>)}</div>
          {r.status !== "Resolved" ? (
            <>
              <Fld label={`Reply to ${parent?.name ?? "the sender"}`}><textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write your answer" /></Fld>
              <div className="acts">
                <Btn kind="ink" disabled={!reply.trim()} onClick={() => { answerQuery(r.id, c.myName, reply.trim(), false); setReply(""); setMsg(`Reply sent. Told: ${parent?.name ?? "the parent"} (app and WhatsApp)`); }}><Send size={15} /> Send reply</Btn>
                <Btn kind="ok" onClick={() => { answerQuery(r.id, c.myName, reply.trim() || "Sorted. Thank you for letting us know.", true); setReply(""); setMsg(`Answered and closed. Told: ${parent?.name ?? "the parent"} (app and WhatsApp), who can now rate the answer`); }}><CheckCircle2 size={15} /> Answer and close</Btn>
              </div>
              <Fld label="Not yours? Pass it on"><select value="" onChange={(e) => { if (e.target.value) { const t = staffOf(d, e.target.value); passQuery(r.id, c.myName, t.id); setMsg(`Passed to ${t.name}. Told: ${t.name} (app), ${parent?.name ?? "the parent"} (app and WhatsApp)`); } }}><option value="">Choose a colleague…</option>{colleagues.map((t) => <option key={t.id} value={t.id}>{t.name}, {t.title}</option>)}</select></Fld>
            </>
          ) : <p className="told"><CheckCircle2 size={14} /> Closed on {nice(r.resolvedOn ?? d.today)}.</p>}
        </Box>
      </div>
    </Page>
  );
  return (
    <Page title="Parent queries" sub={mineOnly ? "Queries parents sent to you. Answer here; the parent is told at once." : "Every query, who has it, and whether it is late."}>
      <HowItWorks flow="queries" />
      <div className="tiles">
        <Tile label="Waiting for an answer" value={list.filter((x) => x.status !== "Resolved").length} />
        <Tile label="Late" value={list.filter((x) => x.status !== "Resolved" && x.due < d.today).length} tone="down" note={`past ${d.rules.queryDays} days go to the principal`} />
        <Tile label="Answered this month" value={list.filter((x) => x.status === "Resolved" && x.resolvedOn?.slice(0, 7) === d.today.slice(0, 7)).length} />
        <Tile label="Parent rating" value={(() => { const rr = list.filter((x) => x.rating); return rr.length ? `${(rr.reduce((a, x) => a + x.rating!, 0) / rr.length).toFixed(1)} of 5` : "—"; })()} />
      </div>
      <div className="seg-tabs">{(["Waiting", "Answered", "All"] as const).map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t === "Waiting" ? "Waiting for an answer" : t}</button>)}</div>
      <div className="q-list">{shown.slice(0, 40).map((x) => (
        <button key={x.id} className={`q-c ${x.status !== "Resolved" && x.due < d.today ? "late" : ""}`} onClick={() => setOpen(x.id)}>
          <span className="q-top"><b>{x.subject}</b><Tag t={x.kind} tone={x.kind === "Complaint" ? "bad" : x.kind === "Supply" ? "plain" : "info"} /></span>
          <small>{`${x.from} · with ${x.owner} · answer by ${nice(x.due)}${x.status !== "Resolved" && x.due < d.today ? " (late)" : ""}`}</small>
          <Tracker q={x} />
        </button>
      ))}</div>
      {!shown.length && <p className="empty">Nothing here.</p>}
    </Page>
  );
}

export function ParentQueries({ c }: { c: Ctx }) {
  const { d } = c;
  const kids = d.students.filter((s) => c.studentIds.has(s.id));
  const mine = d.requests.filter((r) => r.studentId && c.studentIds.has(r.studentId));
  const [f, setF] = useState({ kid: kids[0]?.id ?? "", kind: "Request" as "Request" | "Complaint", topic: "learning", subject: "", text: "" });
  const [sent, setSent] = useState("");
  const to = f.kid ? routeQuery(d, f.kid, f.topic) : undefined;
  return (
    <Page title="Ask the school" sub="Ask a question or raise a concern. You can follow it step by step.">
      <HowItWorks flow="queries" />
      <Box title="New question">
        <div className="form">
          {kids.length > 1 && <Fld label="Child"><select value={f.kid} onChange={(e) => setF({ ...f, kid: e.target.value })}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></Fld>}
          <Fld label="About"><select value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{QUERY_TOPICS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}</select></Fld>
          <Fld label="Type"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as "Request" | "Complaint" })}><option value="Request">Question or request</option><option value="Complaint">Complaint</option></select></Fld>
        </div>
        <Fld label="Subject"><input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="e.g. Bus pick-up time" /></Fld>
        <Fld label="Details"><textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Fld>
        {to && <p className="route"><Info size={15} /><span>{`This goes to ${to.name}, ${to.title}. You will hear back by ${nice(addDays(d.today, d.rules.queryDays))}.`}</span></p>}
        <div className="acts"><Btn kind="pulse" disabled={!f.subject.trim()} onClick={() => { raiseQuery(f.kid, f.kind, f.topic, f.subject.trim(), f.text.trim()); setSent(`Sent to ${to?.name}. You will be told in the app and on WhatsApp when they answer.`); setF({ ...f, subject: "", text: "" }); }}><Send size={15} /> Send</Btn></div>
        {sent && <Told text={sent} />}
      </Box>
      <Box title="Your questions">
        {!mine.length && <p className="empty">No questions yet.</p>}
        <div className="q-list">{mine.map((r) => (
          <div key={r.id} className="q-c">
            <span className="q-top"><b>{r.subject}</b><Tag t={r.status === "Resolved" ? "Answered" : r.replies.length ? "Replied" : "Waiting"} tone={r.status === "Resolved" ? "ok" : "warn"} /></span>
            <small>{`With ${r.owner} · answer by ${nice(r.due)}`}</small>
            <Tracker q={r} />
            {r.replies.length > 0 && <p className="q-reply"><b>{r.replies[r.replies.length - 1].by}:</b> {r.replies[r.replies.length - 1].text}</p>}
            {r.status === "Resolved" && (r.rating ? <small>You rated this {r.rating} of 5. Thank you.</small> : <span className="acts"><small>How was the answer?</small>{[1, 2, 3, 4, 5].map((n) => <button key={n} className="b-btn line sm" onClick={() => rateQuery(r.id, n)}>{n}</button>)}</span>)}
          </div>
        ))}</div>
      </Box>
    </Page>
  );
}

/* ---------- Ask EduPulse: quick answers from the school's own records ---------- */
type Ans = { text: string; href?: string; link?: string };
function answer(c: Ctx, raw: string): Ans {
  const { d } = c;
  const q = raw.toLowerCase();
  const has = (...w: string[]) => w.some((x) => q.includes(x));
  const kids = d.students.filter((s) => c.studentIds.has(s.id));
  if (has("absent", "present", "attendance", "in school", "hazri", "haazri")) {
    const marked = kids.filter((s) => todayMark(d, s.id) !== "?");
    const ab = marked.filter((s) => todayMark(d, s.id) === "A");
    if (c.role === "parent" || c.role === "student") return { text: kids.map((s) => `${s.name.split(" ")[0]}: ${todayMark(d, s.id) === "A" ? "absent" : todayMark(d, s.id) === "?" ? "not marked yet" : "in school"} today, ${attRate(d, [s.id])}% this month.`).join(" "), href: "/app/attendance", link: "Attendance" };
    return { text: marked.length ? `${ab.length} absent today out of ${marked.length} marked${ab.length ? `: ${ab.slice(0, 5).map((s) => s.name).join(", ")}${ab.length > 5 ? " and more" : ""}` : ""}. ${kids.length - marked.length} not marked yet.` : "Attendance is not marked yet today." };
  }
  if (has("cover", "substitute", "no teacher", "period")) {
    if (c.campusIds.length !== 1) return { text: "Open the cover board and pick a campus.", href: "/app/cover", link: "Cover board" };
    const g = todaySlots(d, c.campusIds[0]).filter((s) => s.away && !s.cover);
    return { text: g.length ? `${g.length} periods have no teacher today: ${g.slice(0, 3).map((s) => `${klass(d, s.classId).name} period ${s.period + 1}`).join(", ")}.` : "Every period has a teacher today.", href: "/app/cover", link: "Cover board" };
  }
  if (has("behind", "weak", "struggl", "kamzor")) {
    const b = behindList(d, c.studentIds).filter((x) => x.level === "Falling behind");
    return { text: b.length ? `${b.length} children are falling behind. Lowest: ${b.slice(0, 3).map((x) => `${x.s.name} (${x.avg}%)`).join(", ")}.` : "No child is falling behind right now.", href: "/app/behind", link: "Falling behind" };
  }
  if (has("homework", "home work")) {
    if (c.role === "parent" || c.role === "student") { const hw = d.homework.filter((h) => c.classIds.includes(h.classId) && h.due >= d.today); return { text: hw.length ? hw.map((h) => `${h.subject}: ${h.title}, due ${nice(h.due)}`).join(". ") + "." : "No homework due.", href: "/app/homework", link: "Homework" }; }
    const w = d.homework.filter((h) => c.classIds.includes(h.classId) && h.due < d.today && !h.checked);
    return { text: `${w.length} homework tasks are waiting to be checked.`, href: c.role === "teacher" ? "/app/homework" : "/app/homework-board", link: "Homework" };
  }
  if (has("fee", "fees", "payment", "voucher")) {
    if (c.role === "parent") { const v = d.vouchers.filter((x) => c.studentIds.has(x.studentId) && x.paid < x.amount); return { text: v.length ? `${v.length} ${v.length === 1 ? "voucher is" : "vouchers are"} open: ${v.map((x) => `${x.month}, Rs ${x.amount.toLocaleString("en-PK")}`).join("; ")}.` : "Nothing is due. Thank you.", href: "/app/fees", link: "Fees" }; }
    return { text: "Fees are handled by accounts. Parents get reminders in the app and on WhatsApp.", href: c.role === "office" || c.role === "principal" ? "/app/fees" : undefined, link: "Fees" };
  }
  if (has("leave", "chutti", "chhutti")) return { text: "Teachers ask for leave in Me > Timetable and leave. The principal approves it, and the empty periods appear on the cover board straight away.", href: c.role === "teacher" ? "/app/timetable" : undefined, link: "Timetable and leave" };
  if (has("lesson plan", "lesson")) return { text: "Lessons are planned for each day and recorded in step 2 of the teacher's Aaj screen, in one click when everyone met the objectives.", href: c.role === "teacher" ? "/app" : undefined, link: "Aaj" };
  if (has("query", "complaint", "request", "question")) {
    const open = d.requests.filter((r) => c.campusIds.includes(r.campusId) && r.status !== "Resolved" && (c.role !== "teacher" || r.owner === c.myName));
    return { text: c.role === "parent" ? "Ask in Talk > Requests. Learning questions go to the class teacher, fees to accounts and anything else to the principal." : `${open.length} parent queries are waiting for an answer.`, href: "/app/requests", link: "Queries" };
  }
  if (has("test", "exam")) { const t = d.tests.filter((x) => c.classIds.includes(x.classId) && x.date >= d.today).slice(0, 4); return { text: t.length ? t.map((x) => `${x.title} on ${nice(x.date, { weekday: "short", day: "numeric", month: "short" })}`).join(". ") + "." : "No tests coming up." }; }
  if (has("principal", "head")) return { text: `The principal is ${principalOf(d, c.campusIds[0]).name}.` };
  return { text: "I can answer questions about attendance, homework, cover, children falling behind, fees, leave, tests and parent queries. Try one of the suggestions." };
}
const SUGGEST: Record<string, string[]> = {
  parent: ["Is my child in school today?", "What homework is due?", "What fees are due?", "When is the next test?"],
  student: ["What homework is due?", "When is the next test?"],
  teacher: ["Who is absent today?", "How do I ask for leave?", "Which children are falling behind?", "How many queries are waiting?"],
};
export function Ask({ c }: { c: Ctx }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<{ q: string; a: Ans }[]>([]);
  const ask = (t: string) => { if (!t.trim()) return; setLog((l) => [...l, { q: t, a: answer(c, t) }]); setQ(""); };
  const sug = SUGGEST[c.role] ?? ["Which periods have no teacher?", "Which children are falling behind?", "How many queries are waiting?", "Who is absent today?"];
  return (
    <>
      <button className={`ask-fab ${open ? "hide" : ""}`} onClick={() => setOpen(true)} aria-label="Ask EduPulse"><Bot size={22} /><span>Ask</span></button>
      {open && (
        <div className="ask" role="dialog" aria-label="Ask EduPulse">
          <div className="ask-h"><Bot size={18} /><b>Ask EduPulse</b><button aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></div>
          <div className="ask-b">
            {!log.length && <p className="small muted">Quick answers from your school&apos;s records.</p>}
            {log.map((x, i) => <div key={i} className="ask-m"><p className="q">{x.q}</p><p className="a">{x.a.text}{x.a.href && <> <Link href={x.a.href} onClick={() => setOpen(false)}>{x.a.link} →</Link></>}</p></div>)}
          </div>
          <div className="ask-s">{sug.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>
          <form className="ask-f" onSubmit={(e) => { e.preventDefault(); ask(q); }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question" /><button aria-label="Send"><Send size={16} /></button></form>
        </div>
      )}
    </>
  );
}

/* ---------- A plan's review: did it help? ---------- */
export function PlanProgress({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const p = d.plans.find((x) => x.id === id);
  if (!p) return null;
  const m = planNow(d, p);
  if (!m) return null;
  const W = 100;
  const pos = (v: number) => `${Math.max(0, Math.min(W, v))}%`;
  return (
    <Box title="Did it help?">
      <div className="measure">
        <div className="m-track"><i className="m-base" style={{ left: pos(m.base) }} /><i className="m-goal" style={{ left: pos(m.goal) }} /><i className="m-now" style={{ left: pos(m.now) }} /></div>
        <div className="m-k"><span><i className="m-base" /> Start {m.base}%</span><span><i className="m-now" /> Now {m.now}%</span><span><i className="m-goal" /> Target {m.goal}%</span></div>
      </div>
      <p className={`verdict ${m.now >= m.goal ? "ok" : m.moved >= 40 ? "info" : "warn"}`}><Sparkles size={15} /> {m.verdict} <small>{`(${Math.max(0, m.moved)}% of the way to the target)`}</small></p>
      {p.approvedBy ? <p className="tiny muted">Approved by {p.approvedBy}.</p> : p.source === "AI" && (c.role === "section" || c.role === "principal") && <Btn kind="ok" sm onClick={() => approvePlan(p.id, c.myName)}><CheckCircle2 size={14} /> Approve this plan</Btn>}
    </Box>
  );
}
