"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BellRing, BookOpenCheck, Check, ClipboardList, PackageCheck, PackagePlus, Plus, Save, Send, ShoppingCart, Trash2, Undo2, Users, X } from "lucide-react";
import {
  CURRICULUM, PERIODS, TERM, WEEK_NOW, achieved, addNote, behindList, campus, coordinatorOf, coverage, cycleObs, decidePurchase, draftLessonPlan, groupsFor, issueSupply,
  klass, nice, nudge, objective, objectivesFor, orderSupply, pct, plural, reorderStock, requestSupplies, reviewLessonPlan, reviewerFor, rs, saveLessonPlan, setDay, shortOf,
  staffOf, stockOf, student, timetable, todaySlots, toggleTaught, weekStart, type DayMode, type LessonPlan, type Note, type ObsStatus,
} from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tag } from "./kit";
import { HowItWorks, Todo, Told } from "./growth";
import type { Ctx } from "./scope";

const ORDER: ObsStatus[] = ["Not assessed", "Not yet", "Emerging", "Achieved"];
const SHORT: Record<ObsStatus, string> = { Achieved: "A", Emerging: "E", "Not yet": "N", "Not assessed": "–" };
const gradeClasses = (c: Ctx) => c.d.classes.filter((k) => c.classIds.includes(k.id) && k.grade !== "M1");
const isTeacher = (c: Ctx) => c.role === "teacher";
const SUBJ = ["English", "Urdu", "Maths", "Science", "Social Studies"];
/** The classes a teacher teaches in the week, from the timetable. */
const taughtBy = (c: Ctx) => {
  const me = staffOf(c.d, c.s.id);
  const ids = [...new Set(timetable(c.d, me.campusId!).filter((s) => s.teacherId === me.id).map((s) => s.classId))];
  return c.d.classes.filter((k) => ids.includes(k.id) && k.grade !== "M1");
};

/* ---------- Curriculum and milestones ---------- */
export function CurriculumPage({ c }: { c: Ctx }) {
  const { d } = c;
  const classes = gradeClasses(c);
  const [cid, setCid] = useState(classes[0]?.id ?? "");
  const [subj, setSubj] = useState("");
  const [told, setTold] = useState("");
  if (!classes.length) return <Page title="Curriculum and milestones"><Box><p className="muted">No classes in your view.</p></Box></Page>;
  const k = klass(d, cid);
  const mine = isTeacher(c) && k.teacherId === c.s.id;
  const objs = objectivesFor(k.grade, subj || undefined);
  const remind = (id: string) => {
    const kk = klass(d, id); const t = staffOf(d, kk.teacherId); const miss = coverage(d, id).missing.map((o) => o.code).join(", ");
    nudge(t.id, c.myName, `${kk.name} is behind the scheme of work: ${miss}. Please teach these or mark them taught.`);
    setTold(`Told: ${t.name} (app)`);
  };
  return (
    <Page title="Curriculum and milestones" sub={`${TERM}, week ${WEEK_NOW}. What children are expected to learn and when, and how far each class has got.`}>
      <HowItWorks flow="curriculum" />
      {!isTeacher(c) && (
        <Box title="Coverage by class">
          {told && <Told text={told} />}
          <Table rows={classes} rowKey={(x) => x.id} cols={[
            ["Class", (x) => <b>{x.name}</b>],
            ["Teacher", (x) => staffOf(d, x.teacherId).name],
            ["Taught to date", (x) => { const v = coverage(d, x.id); return <span className="cov"><Bar p={v.pct} /> {`${v.taught} of ${v.due}`}</span>; }],
            ["Behind schedule", (x) => { const v = coverage(d, x.id); return v.missing.length ? <span className="codes">{v.missing.map((o) => <Tag key={o.code} t={o.code} tone="bad" />)}</span> : <Tag t="On schedule" tone="ok" />; }],
            ["", (x) => coverage(d, x.id).missing.length ? <Btn sm onClick={() => remind(x.id)}><BellRing size={14} /> Remind</Btn> : null],
          ]} />
        </Box>
      )}
      <Box title={`Objectives, ${k.name}`} action={<div className="acts">
        {classes.length > 1 && <select className="inp" aria-label="Class" value={cid} onChange={(e) => setCid(e.target.value)}>{classes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}
        <select className="inp" aria-label="Subject" value={subj} onChange={(e) => setSubj(e.target.value)}><option value="">All subjects</option>{SUBJ.map((x) => <option key={x}>{x}</option>)}</select>
      </div>}>
        <Table rows={objs} rowKey={(o) => o.code} cols={[
          ["Week", (o) => <span className={o.week <= WEEK_NOW ? "" : "muted"}>{o.week}</span>],
          ["Objective", (o) => <span className="obj"><b>{o.text}</b><small>{`${o.code} · ${o.subject} · ${o.strand}`}</small></span>],
          ["Children achieved", (o) => { const a = achieved(d, k.id, o.code); return (d.taught[k.id] ?? []).includes(o.code) ? <span className="cov"><Bar p={a.pct} /> {`${a.achieved} of ${a.size}`}</span> : <span className="muted">—</span>; }],
          ["Status", (o) => {
            const done = (d.taught[k.id] ?? []).includes(o.code);
            const tag = done ? <Tag t="Taught" tone="ok" /> : o.week <= WEEK_NOW ? <Tag t="Behind schedule" tone="bad" /> : <Tag t="Coming up" tone="plain" />;
            return mine ? <span className="acts">{tag}<Btn sm onClick={() => toggleTaught(k.id, o.code, c.myName)}>{done ? <><Undo2 size={13} /> Undo</> : <><Check size={13} /> Mark taught</>}</Btn></span> : tag;
          }],
        ]} />
        <p className="tiny muted">Sample objectives in the style of Cambridge stage objectives and Pakistan&apos;s national curriculum. The school can replace them with its own scheme of work.</p>
      </Box>
    </Page>
  );
}

/* ---------- Observe and assess: each child against each objective, plus quick notes ---------- */
export function ObservePage({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const k = gradeClasses(c)[0];
  const [subj, setSubj] = useState(me.subject ?? "Maths");
  const [form, setForm] = useState({ sid: "", kind: "Observation" as Note["kind"], code: "", text: "", shared: false });
  const [told, setTold] = useState("");
  if (!k) return <Page title="Observe and assess"><Box><p className="muted">No class.</p></Box></Page>;
  const kids = d.students.filter((s) => s.classId === k.id);
  const objs = objectivesFor(k.grade, subj).filter((o) => o.week <= WEEK_NOW + 3);
  const notes = d.notes.filter((n) => kids.some((s) => s.id === n.studentId)).slice(0, 8);
  const save = () => {
    if (!form.sid || !form.text.trim()) return;
    addNote({ studentId: form.sid, by: c.myName, kind: form.kind, text: form.text.trim(), code: form.code || undefined, shared: form.shared });
    const s = student(d, form.sid)!;
    setTold(form.shared ? `Saved to ${s.name}'s learning record. Told: ${s.name.split(" ")[0]}'s parent (app and WhatsApp)` : `Saved to ${s.name}'s learning record.`);
    setForm({ ...form, text: "" });
  };
  return (
    <Page title="Observe and assess" sub={`${k.name}. Tap a cell to move it along: not assessed, not yet, emerging, achieved. Each child is recorded on their own.`}>
      <HowItWorks flow="observe" />
      <div className="acts">{SUBJ.map((x) => <button key={x} className={`b-btn sm ${x === subj ? "ink" : "line"}`} onClick={() => setSubj(x)}>{x}</button>)}</div>
      <div className="legend">{ORDER.map((o) => <span key={o}><i className={`o-${o.replace(" ", "-")}`} /> {o}</span>)}</div>
      <Box>
        <div className="mgrid">
          <table>
            <thead><tr><th>Child</th>{objs.map((o) => <th key={o.code} title={o.text}>{o.code}</th>)}<th>Achieved</th></tr></thead>
            <tbody>{kids.map((s) => (
              <tr key={s.id}>
                <td><Link href={`/app/students/${s.id}`}><b>{s.name}</b></Link></td>
                {objs.map((o) => { const v = d.obs[s.id]?.[o.code] ?? "Not assessed"; return <td key={o.code}><button className={`o-${v.replace(" ", "-")}`} aria-label={`${s.name}, ${o.code}: ${v}`} onClick={() => cycleObs(s.id, o.code)}>{SHORT[v]}</button></td>; })}
                <td>{`${objs.filter((o) => d.obs[s.id]?.[o.code] === "Achieved").length}/${objs.length}`}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Box>
      <div className="grid2">
        <Box title="Class picture">
          <Table rows={objs} rowKey={(o) => o.code} cols={[
            ["Objective", (o) => <span className="obj"><b>{o.code}</b><small>{o.text}</small></span>],
            ["Achieved", (o) => achieved(d, k.id, o.code).achieved],
            ["Emerging", (o) => achieved(d, k.id, o.code).emerging],
            ["Not yet", (o) => { const n = achieved(d, k.id, o.code).notYet; return n >= 4 ? <Tag t={`${n}: plan a small group`} tone="bad" /> : n; }],
          ]} />
        </Box>
        <Box title="Quick note">
          {told && <Told text={told} />}
          <div className="form-col">
            <Fld label="Child"><select value={form.sid} onChange={(e) => setForm({ ...form, sid: e.target.value })}><option value="">Choose a child</option>{kids.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Fld>
            <div className="seg" role="group" aria-label="Kind">{(["Observation", "Achievement", "Concern"] as const).map((x) => <button key={x} className={form.kind === x ? `on ${x === "Concern" ? "no" : x === "Achievement" ? "yes" : "x"}` : ""} onClick={() => setForm({ ...form, kind: x })}>{x}</button>)}</div>
            <Fld label="Objective (optional)"><select value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}><option value="">None</option>{objs.map((o) => <option key={o.code} value={o.code}>{`${o.code}: ${o.text}`}</option>)}</select></Fld>
            <Fld label="What did you see?"><textarea value={form.text} placeholder="e.g. Explained the method to a partner without help" onChange={(e) => setForm({ ...form, text: e.target.value })} /></Fld>
            <label className="check"><input type="checkbox" checked={form.shared} onChange={(e) => setForm({ ...form, shared: e.target.checked })} /> Share with the parent</label>
            <Btn kind="ink" onClick={save} disabled={!form.sid || !form.text.trim()}><Save size={15} /> Save note</Btn>
          </div>
        </Box>
      </div>
      <Box title="Recent notes"><NoteList notes={notes} label={(n) => student(d, n.studentId)?.name ?? ""} /></Box>
    </Page>
  );
}
const NOTE_TONE = { Observation: "info", Achievement: "ok", Concern: "bad" } as const;
function NoteList({ notes, label }: { notes: Note[]; label?: (n: Note) => string }) {
  if (!notes.length) return <p className="empty">No notes yet.</p>;
  return <ul className="notes">{notes.map((n) => <li key={n.id}><Tag t={n.kind} tone={NOTE_TONE[n.kind]} /><span><b>{n.text}</b><small>{`${label ? `${label(n)} · ` : ""}${n.by} · ${nice(n.date)}${n.code ? ` · ${n.code}` : ""}${n.shared ? " · shared with parent" : ""}`}</small></span></li>)}</ul>;
}

/** The learning record on a child's profile: objectives by subject, and the notes about them. */
export function LearningRecord({ c, sid }: { c: Ctx; sid: string }) {
  const { d } = c;
  const s = student(d, sid)!;
  const k = klass(d, s.classId);
  if (k.grade === "M1") return null;
  const taught = d.taught[k.id] ?? [];
  const rows = SUBJ.map((x) => { const objs = objectivesFor(k.grade, x).filter((o) => taught.includes(o.code)); const a = objs.filter((o) => d.obs[sid]?.[o.code] === "Achieved").length; const ny = objs.filter((o) => d.obs[sid]?.[o.code] === "Not yet"); return { x, n: objs.length, a, ny }; });
  const notes = d.notes.filter((n) => n.studentId === sid);
  return (
    <Box title="Learning record" action={isTeacher(c) ? <Link className="b-btn line sm" href="/app/observe">Observe</Link> : undefined}>
      <div className="rec">{rows.map((r) => (
        <div key={r.x}><span>{r.x}</span><Bar p={pct(r.a, r.n)} /><b>{`${r.a} of ${r.n}`}</b>{r.ny.length ? <small className="bad-t">{`Not yet: ${r.ny.map((o) => o.code).join(", ")}`}</small> : <small />}</div>
      ))}</div>
      <h3 className="h3">Notes</h3>
      <NoteList notes={notes} />
    </Box>
  );
}

/* ---------- My day plan: each lesson today, how it is taught, and what happened ---------- */
const MODES: DayMode[] = ["Whole class", "Groups", "Individual"];
export function DayPlan({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const slots = todaySlots(d, me.campusId!).filter((s) => s.teaching === me.id).sort((a, b) => a.period - b.period);
  const week = weekStart(d.today);
  const done = slots.filter((s) => d.dayPlan[`${s.classId}|${s.period}`]?.status).length;
  return (
    <Page title="My day plan" sub={`${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}. Each lesson starts from this week's lesson plan. Change how you teach it, then record what happened.`}>
      <HowItWorks flow="dayplan" />
      <div className="strip">
        <div><small>Lessons today</small><b>{slots.length}</b></div>
        <div><small>Recorded</small><b>{`${done} of ${slots.length}`}</b></div>
        <div><small>Children to see in a small group</small><b>{slots.reduce((n, s) => { const k = klass(d, s.classId); const o = focusFor(c, s.classId, s.subject, week, k.grade); return n + (o ? groupsFor(d, s.classId, o).teacher.length : 0); }, 0)}</b></div>
      </div>
      {!slots.length && <Box><p className="muted">No lessons for you today.</p></Box>}
      {slots.map((s) => {
        const key = `${s.classId}|${s.period}`;
        const k = klass(d, s.classId);
        const e = d.dayPlan[key] ?? { mode: "Whole class" as DayMode };
        const code = focusFor(c, s.classId, s.subject, week, k.grade);
        const o = code ? objective(code) : undefined;
        const g = code ? groupsFor(d, s.classId, code) : undefined;
        const first = (l: { name: string }[]) => l.map((x) => x.name.split(" ")[0]).join(", ") || "—";
        const taught = !!code && (d.taught[s.classId] ?? []).includes(code);
        return (
          <section key={key} className={`box lesson-c ${e.status ? "is-done" : ""}`}>
            <div className="lesson-h">
              <span className="lesson-t"><b>{PERIODS[s.period]}</b><small>{`Period ${s.period + 1}`}</small></span>
              <span className="grow"><b>{`${k.name} · ${s.subject}`}</b><small>{o ? `${o.code}: ${o.text}` : "Free choice"}{s.away ? "" : ""}</small></span>
              {e.status && <Tag t={e.status} tone={e.status === "Done" ? "ok" : e.status === "Partly" ? "warn" : "plain"} />}
            </div>
            <div className="seg mode" role="group" aria-label="How you will teach it">{MODES.map((m) => <button key={m} className={e.mode === m ? "on x" : ""} onClick={() => setDay(key, { mode: m })}>{m}</button>)}</div>
            {g && e.mode === "Groups" && (
              <div className="groups">
                <div className="grp g-t"><b>With the teacher</b><small>{`${g.teacher.length} · not yet or falling behind`}</small><p>{first(g.teacher)}</p></div>
                <div className="grp g-p"><b>Practise in pairs</b><small>{`${g.practise.length} · emerging`}</small><p>{first(g.practise)}</p></div>
                <div className="grp g-e"><b>Extend</b><small>{`${g.extend.length} · already achieved`}</small><p>{first(g.extend)}</p></div>
              </div>
            )}
            {g && e.mode === "Individual" && <p className="small">{`One-to-one today: ${first(g.teacher.slice(0, 4))}. The rest of the class works on the main task.`}</p>}
            <div className="acts lesson-a">
              <span className="small muted">What happened?</span>
              <div className="seg" role="group" aria-label="What happened">{(["Done", "Partly", "Moved"] as const).map((x) => <button key={x} className={e.status === x ? `on ${x === "Done" ? "yes" : x === "Partly" ? "partly" : "x"}` : ""} onClick={() => setDay(key, { status: x })}>{x}</button>)}</div>
              <input className="inp grow" aria-label="Note" placeholder="Note (optional)" value={e.note ?? ""} onChange={(ev) => setDay(key, { note: ev.target.value })} />
              {e.status === "Done" && code && !taught && <Btn sm kind="ok" onClick={() => toggleTaught(s.classId, code, c.myName)}><Check size={14} /> {`Mark ${code} taught`}</Btn>}
              {taught && <Tag t={`${code} taught`} tone="ok" />}
            </div>
          </section>
        );
      })}
    </Page>
  );
}
function focusFor(c: Ctx, classId: string, subject: string, week: string, grade: string) {
  const lp = c.d.lessonPlans.find((p) => p.classId === classId && p.subject === subject && p.week === week);
  if (lp?.objectives[0]) return lp.objectives[0];
  const done = c.d.taught[classId] ?? [];
  return CURRICULUM.find((o) => o.grade === grade && o.subject === subject && !done.includes(o.code))?.code ?? CURRICULUM.find((o) => o.grade === grade && o.subject === subject)?.code;
}

/* ---------- Weekly lesson plans ---------- */
const LP_TONE = { Draft: "plain", Submitted: "warn", Approved: "ok", Returned: "bad" } as const;
const canReview = (c: Ctx, p: LessonPlan) => c.role === "principal" || reviewerFor(c.d, p.classId).id === c.s.id;
export const LessonPlans = ({ c, id }: { c: Ctx; id?: string }) => (id ? <LessonPlanDetail key={id} c={c} id={id} /> : <LessonPlanList c={c} />);
function LessonPlanList({ c }: { c: Ctx }) {
  const { d } = c;
  const router = useRouter();
  const teacher = isTeacher(c);
  const week = weekStart(d.today), next = weekStart(d.today, 1);
  const me = staffOf(d, c.s.id);
  const options = teacher ? taughtBy(c) : [];
  const [cid, setCid] = useState(options.find((k) => k.teacherId === me.id)?.id ?? options[0]?.id ?? "");
  const [wk, setWk] = useState(next);
  const [told, setTold] = useState("");
  const scoped = d.lessonPlans.filter((p) => teacher ? p.staffId === me.id : c.campusIds.includes(klass(d, p.classId).campusId) && (c.role !== "section" || c.classIds.includes(p.classId)));
  const toReview = scoped.filter((p) => p.status === "Submitted" && canReview(c, p));
  const start = () => {
    const ex = d.lessonPlans.find((p) => p.staffId === me.id && p.classId === cid && p.week === wk && p.subject === me.subject);
    if (ex) return router.push(`/app/lesson-plans/${ex.id}`);
    const p = draftLessonPlan(d, me.id, cid, me.subject ?? "Maths", wk);
    saveLessonPlan(p, false);
    router.push(`/app/lesson-plans/${p.id}`);
  };
  /* Classes in view whose class teacher has no plan for next week yet */
  const missing = teacher ? [] : gradeClasses(c).filter((k) => !d.lessonPlans.some((p) => p.classId === k.id && p.week === next && p.status !== "Draft"));
  const remind = (staffId: string, cls: string) => { nudge(staffId, c.myName, `Please submit your lesson plan for ${cls}, week of ${nice(next)}.`); setTold(`Told: ${staffOf(d, staffId).name} (app)`); };
  return (
    <Page title="Lesson plans" sub={`Weekly plans in the usual international layout: objectives, success criteria, starter, main, plenary, differentiation and assessment. The first draft comes from the curriculum.`}>
      <HowItWorks flow="lessonplans" />
      {teacher && (
        <Box title="Plan a week">
          <div className="acts">
            <Fld label="Class"><select value={cid} onChange={(e) => setCid(e.target.value)}>{options.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></Fld>
            <Fld label="Week"><select value={wk} onChange={(e) => setWk(e.target.value)}><option value={week}>{`This week, ${nice(week)}`}</option><option value={next}>{`Next week, ${nice(next)}`}</option></select></Fld>
            <Btn kind="pulse" onClick={start} disabled={!cid}><ClipboardList size={15} /> Draft from the curriculum</Btn>
          </div>
        </Box>
      )}
      {toReview.length > 0 && (
        <Box title="Waiting for your review">
          <ul className="list">{toReview.map((p) => <li key={p.id}><Link className="item" href={`/app/lesson-plans/${p.id}`}><span className="ic warn"><BookOpenCheck size={16} /></span><span className="grow"><b>{`${klass(d, p.classId).name}: ${p.title}`}</b><small>{`${staffOf(d, p.staffId).name} · week of ${nice(p.week)} · sent ${nice(p.submitted ?? d.today)}`}</small></span><Tag t="Submitted" tone="warn" /></Link></li>)}</ul>
        </Box>
      )}
      {missing.length > 0 && (
        <Box title={`No plan yet for the week of ${nice(next)}`}>
          {told && <Told text={told} />}
          <Table rows={missing} rowKey={(k) => k.id} cols={[["Class", (k) => <b>{k.name}</b>], ["Class teacher", (k) => staffOf(d, k.teacherId).name], ["", (k) => <Btn sm onClick={() => remind(k.teacherId, k.name)}><BellRing size={14} /> Remind</Btn>]]} />
        </Box>
      )}
      <Box title={teacher ? "Your plans" : "All plans"}>
        <Table rows={[...scoped].sort((a, b) => b.week.localeCompare(a.week))} rowKey={(p) => p.id} href={(p) => `/app/lesson-plans/${p.id}`} empty="No lesson plans yet." cols={[
          ["Week", (p) => nice(p.week)], ["Class", (p) => klass(d, p.classId).name], ["Plan", (p) => <b>{p.title}</b>], ...(teacher ? [] : [["Teacher", (p: LessonPlan) => staffOf(d, p.staffId).name] as [string, (p: LessonPlan) => React.ReactNode]]),
          ["Objectives", (p) => p.objectives.join(", ")], ["Status", (p) => <Tag t={p.status} tone={LP_TONE[p.status]} />],
        ]} />
      </Box>
    </Page>
  );
}

const FIELDS: [keyof LessonPlan, string][] = [["prior", "Prior learning"], ["starter", "Starter (5 to 10 minutes)"], ["main", "Main activities"], ["plenary", "Plenary"], ["support", "Support"], ["core", "Core"], ["challenge", "Challenge"], ["resources", "Resources"], ["afl", "Assessment for learning"], ["homework", "Homework"]];
function LessonPlanDetail({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const saved = d.lessonPlans.find((p) => p.id === id);
  const [p, setP] = useState<LessonPlan | undefined>(saved);
  const [comment, setComment] = useState("");
  const [told, setTold] = useState("");
  if (!saved || !p) return <Page title="Lesson plan"><Box><p className="muted">This plan was not found.</p><Link className="b-btn line" href="/app/lesson-plans">Lesson plans</Link></Box></Page>;
  const k = klass(d, p.classId);
  const owner = saved.staffId === c.s.id;
  const edit = owner && (saved.status === "Draft" || saved.status === "Returned");
  const set = (key: keyof LessonPlan, v: unknown) => setP({ ...p, [key]: v });
  const objs = objectivesFor(k.grade, p.subject);
  const reviewer = reviewerFor(d, p.classId);
  return (
    <Page title={`${k.name}: ${p.title}`} sub={`${staffOf(d, p.staffId).name} · week of ${nice(p.week)} · reviewed by ${reviewer.name}`} actions={<Tag t={saved.status} tone={LP_TONE[saved.status]} />}>
      {told && <Told text={told} />}
      {saved.status === "Returned" && saved.comment && <div className="callout red"><Undo2 size={17} /><span>{`Returned by ${saved.reviewedBy}: ${saved.comment}`}</span></div>}
      {saved.status === "Approved" && <div className="callout"><Check size={17} /><span>{`Approved by ${saved.reviewedBy ?? reviewer.name}.`}</span></div>}
      <div className="grid2">
        <Box title="Learning objectives">
          {edit ? objs.map((o) => (
            <label key={o.code} className="check"><input type="checkbox" checked={p.objectives.includes(o.code)} onChange={(e) => set("objectives", e.target.checked ? [...p.objectives, o.code] : p.objectives.filter((x) => x !== o.code))} /> {`${o.code}: ${o.text}`}</label>
          )) : <ul className="plain-l">{p.objectives.map((x) => <li key={x}><b>{x}</b> {objective(x)?.text}</li>)}</ul>}
          <h3 className="h3">Success criteria</h3>
          {edit ? <textarea className="inp" rows={3} aria-label="Success criteria" value={p.success.join("\n")} onChange={(e) => set("success", e.target.value.split("\n"))} /> : <ul className="plain-l">{p.success.map((x) => <li key={x}>{x}</li>)}</ul>}
        </Box>
        <Box title="Supplies">
          <p className="small">{p.resources}</p>
          {owner && <Link className="b-btn line sm" href="/app/supplies"><PackagePlus size={14} /> Request supplies</Link>}
          {saved.status === "Approved" && owner && (
            <>
              <h3 className="h3">After teaching: reflection</h3>
              <textarea className="inp" rows={3} aria-label="Reflection" placeholder="What worked, and who needs it again?" value={p.reflection ?? ""} onChange={(e) => set("reflection", e.target.value)} />
              <Btn sm onClick={() => { saveLessonPlan({ ...p, status: "Approved" }, false); setTold("Reflection saved."); }}><Save size={14} /> Save reflection</Btn>
            </>
          )}
          {saved.status === "Approved" && !owner && p.reflection && <><h3 className="h3">Reflection</h3><p className="small">{p.reflection}</p></>}
        </Box>
      </div>
      <Box title="The lesson">
        <div className="lp-grid">{FIELDS.map(([key, label]) => (
          <div key={key} className={`lp-f lp-${key}`}>
            <span>{label}</span>
            {edit ? <textarea className="inp" rows={key === "main" ? 4 : 2} aria-label={label} value={String(p[key] ?? "")} onChange={(e) => set(key, e.target.value)} /> : <p>{String(p[key] ?? "")}</p>}
          </div>
        ))}</div>
      </Box>
      {edit && (
        <div className="acts">
          <Btn onClick={() => { saveLessonPlan(p, false); setTold("Draft saved."); }}><Save size={15} /> Save draft</Btn>
          <Btn kind="ink" onClick={() => { saveLessonPlan(p, true); setTold(`Sent for review. Told: ${reviewer.name} (app)`); }}><Send size={15} /> Submit for review</Btn>
        </div>
      )}
      {saved.status === "Submitted" && canReview(c, saved) && (
        <Box title="Your review">
          <Fld label="Comment for the teacher"><textarea value={comment} placeholder="e.g. Add a support task for the children who were absent" onChange={(e) => setComment(e.target.value)} /></Fld>
          <div className="acts">
            <Btn kind="ok" onClick={() => { reviewLessonPlan(saved.id, c.myName, true, comment); setTold(`Approved. Told: ${staffOf(d, saved.staffId).name} (app)`); }}><Check size={15} /> Approve</Btn>
            <Btn onClick={() => { reviewLessonPlan(saved.id, c.myName, false, comment || "Please revise and send again."); setTold(`Returned. Told: ${staffOf(d, saved.staffId).name} (app)`); }}><Undo2 size={15} /> Return for changes</Btn>
          </div>
        </Box>
      )}
      <Link className="b-btn line" href="/app/lesson-plans">All lesson plans</Link>
    </Page>
  );
}

/* ---------- Supplies: request, check the stock room, issue or order ---------- */
export function SuppliesPage({ c }: { c: Ctx }) {
  const { d } = c;
  const me = c.role === "parent" || c.role === "student" ? undefined : staffOf(d, c.s.id);
  const coord = c.role === "coordinator";
  const asker = c.role === "teacher" || c.role === "montessori";
  const reqs = d.requests.filter((r) => r.kind === "Supply" && c.campusIds.includes(r.campusId) && (!asker || r.from === c.myName));
  const open = reqs.filter((r) => r.status !== "Resolved");
  const stock = d.stock.filter((s) => c.campusIds.includes(s.campusId));
  const [rows, setRows] = useState<{ stockId: string; qty: number }[]>([{ stockId: stock[0]?.id ?? "", qty: 1 }]);
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [told, setTold] = useState("");
  const send = () => {
    if (!me || !subject.trim()) return;
    requestSupplies(me.id, rows.filter((r) => r.stockId && r.qty > 0), subject.trim(), note.trim());
    setTold(`Sent. Told: ${coordinatorOf(d, me.campusId!).name} (app)`); setSubject(""); setNote(""); setRows([{ stockId: stock[0]?.id ?? "", qty: 1 }]);
  };
  return (
    <Page title="Supplies" sub={coord ? "Each request is checked against the stock room. Issue what is there; order what is missing, and the principal approves the purchase." : "Ask for classroom materials. The academic coordinator checks the stock room and tells you when they are ready."}>
      <HowItWorks flow="supplies" />
      {told && <Told text={told} />}
      {asker && (
        <Box title="New request">
          <div className="form-col">
            <Fld label="What is it for?"><input value={subject} placeholder="e.g. Fractions lessons, Class 6-A" onChange={(e) => setSubject(e.target.value)} /></Fld>
            {rows.map((r, i) => { const s = stock.find((x) => x.id === r.stockId); return (
              <div key={i} className="sup-row">
                <select className="inp" aria-label="Item" value={r.stockId} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, stockId: e.target.value } : x))}>{stock.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                <input className="inp qty" type="number" min={1} aria-label="Quantity" value={r.qty} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, qty: Number(e.target.value) } : x))} />
                <small className={s && s.qty >= r.qty ? "ok-t" : "bad-t"}>{s ? `${s.qty} in stock` : ""}</small>
                {rows.length > 1 && <button className="icon-b" aria-label="Remove" onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 size={15} /></button>}
              </div>
            ); })}
            <div className="acts"><Btn sm onClick={() => setRows([...rows, { stockId: stock[0]?.id ?? "", qty: 1 }])}><Plus size={14} /> Add an item</Btn></div>
            <Fld label="Note (optional)"><input value={note} onChange={(e) => setNote(e.target.value)} /></Fld>
            <Btn kind="ink" onClick={send} disabled={!subject.trim()}><Send size={15} /> Send request</Btn>
          </div>
        </Box>
      )}
      <Box title={coord ? "Requests to handle" : "Open requests"}>
        {!open.length ? <p className="empty">No open requests.</p> : <ul className="sup-list">{open.map((r) => {
          const short = shortOf(d, r);
          const waiting = d.purchases.some((p) => p.requestId === r.id && p.status === "Waiting");
          return (
            <li key={r.id}>
              <div className="sup-h"><b>{r.subject}</b><small>{`${r.from} · ${nice(r.opened ?? d.today)} · due ${nice(r.due)}`}</small><Tag t={r.status} /></div>
              {r.items?.length ? <ul className="sup-items">{r.items.map((i) => { const s = stockOf(d, i.stockId); return <li key={i.stockId}><span>{`${i.qty} × ${s.name}`}</span><Tag t={s.qty >= i.qty ? `${s.qty} in stock` : `Only ${s.qty} in stock`} tone={s.qty >= i.qty ? "ok" : "bad"} /></li>; })}</ul> : <p className="small">{r.text}</p>}
              {r.replies.length > 0 && <p className="tiny muted">{r.replies[r.replies.length - 1].text}</p>}
              {coord && <div className="acts">
                {waiting ? <Tag t="Waiting for the principal" tone="warn" />
                  : short.length ? <Btn kind="pulse" sm onClick={() => { orderSupply(r.id, c.myName); setTold(`Ordered. Told: ${r.from} and ${staffOf(d, campus(d, r.campusId).principal).name} (app)`); }}><ShoppingCart size={14} /> Order what is missing</Btn>
                  : <Btn kind="ok" sm onClick={() => { issueSupply(r.id, c.myName); setTold(`Issued. Told: ${r.from} (app)`); }}><PackageCheck size={14} /> Issue from stock</Btn>}
              </div>}
            </li>
          );
        })}</ul>}
      </Box>
      <Box title="Done">
        <Table rows={reqs.filter((r) => r.status === "Resolved")} rowKey={(r) => r.id} empty="Nothing finished yet." cols={[["Request", (r) => <b>{r.subject}</b>], ["From", (r) => r.from], ["Closed", (r) => nice(r.resolvedOn ?? d.today)], ["", (r) => r.replies[r.replies.length - 1]?.text ?? ""]]} />
      </Box>
    </Page>
  );
}

export function StockPage({ c }: { c: Ctx }) {
  const { d } = c;
  const stock = d.stock.filter((s) => c.campusIds.includes(s.campusId));
  const [told, setTold] = useState("");
  const low = stock.filter((s) => s.qty < s.reorder);
  const waiting = (id: string) => d.purchases.some((p) => p.status === "Waiting" && p.items.some((i) => i.stockId === id));
  return (
    <Page title="Stock room" sub="What is on the shelf, and the level at which each item is reordered.">
      {told && <Told text={told} />}
      <div className="strip">
        <div><small>Items</small><b>{stock.length}</b></div>
        <div><small>Below reorder level</small><b className={low.length ? "bad-t" : "ok-t"}>{low.length}</b></div>
        <div><small>Stock value</small><b>{rs(stock.reduce((n, s) => n + s.qty * s.cost, 0))}</b></div>
        <div><small>Purchases waiting</small><b>{d.purchases.filter((p) => c.campusIds.includes(p.campusId) && p.status === "Waiting").length}</b></div>
      </div>
      <Box>
        <Table rows={[...stock].sort((a, b) => a.qty / a.reorder - b.qty / b.reorder)} rowKey={(s) => s.id} cols={[
          ["Item", (s) => <b>{s.name}</b>],
          ["In stock", (s) => `${s.qty} ${plural(s.unit)}`],
          ["Reorder level", (s) => s.reorder],
          ["Unit cost", (s) => rs(s.cost)],
          ["Status", (s) => s.qty < s.reorder ? <Tag t="Low" tone="bad" /> : <Tag t="OK" tone="ok" />],
          ["", (s) => c.role !== "coordinator" ? null : waiting(s.id) ? <Tag t="Ordered" tone="info" /> : s.qty < s.reorder ? <Btn sm onClick={() => { reorderStock(s.id, c.myName); setTold(`Purchase sent for approval. Told: ${staffOf(d, campus(d, s.campusId).principal).name} (app)`); }}><ShoppingCart size={14} /> Reorder</Btn> : null],
        ]} />
      </Box>
    </Page>
  );
}

export function PurchasesPage({ c }: { c: Ctx }) {
  const { d } = c;
  const list = d.purchases.filter((p) => c.campusIds.includes(p.campusId));
  const [told, setTold] = useState("");
  const decide = (id: string, ok: boolean) => { decidePurchase(id, c.myName, ok); const p = list.find((x) => x.id === id)!; const r = p.requestId ? d.requests.find((x) => x.id === p.requestId) : undefined; setTold(`${ok ? "Approved" : "Declined"}. Told: ${coordinatorOf(d, p.campusId).name}${ok && r ? ` and ${r.from}` : ""} (app)`); };
  return (
    <Page title="Purchases" sub="Orders for the stock room, raised by the academic coordinator. Approve or decline each one.">
      <HowItWorks flow="supplies" />
      {told && <Told text={told} />}
      <Box>
        <Table rows={list} rowKey={(p) => p.id} empty="No purchases." cols={[
          ["For", (p) => <span className="obj"><b>{p.why}</b><small>{`${p.by} · ${nice(p.at)}`}</small></span>],
          ["Items", (p) => p.items.map((i) => `${i.qty} × ${stockOf(d, i.stockId).name}`).join(", ")],
          ["Cost", (p) => <b>{rs(p.cost)}</b>],
          ["", (p) => p.status !== "Waiting" ? <Tag t={p.status} tone={p.status === "Approved" ? "ok" : "plain"} /> : c.role === "principal" ? <span className="acts"><Btn kind="ok" sm onClick={() => decide(p.id, true)}><Check size={14} /> Approve</Btn><Btn sm onClick={() => decide(p.id, false)}><X size={14} /> Decline</Btn></span> : <Tag t="Waiting" tone="warn" />],
        ]} />
      </Box>
    </Page>
  );
}

/* ---------- Academic coordinator: home ---------- */
export function AcademicToday({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const [told, setTold] = useState("");
  const classes = gradeClasses(c);
  const reqs = d.requests.filter((r) => r.kind === "Supply" && c.campusIds.includes(r.campusId) && r.status === "Open");
  const low = d.stock.filter((s) => c.campusIds.includes(s.campusId) && s.qty < s.reorder && !d.purchases.some((p) => p.status === "Waiting" && p.items.some((i) => i.stockId === s.id)));
  const plans = d.lessonPlans.filter((p) => p.status === "Submitted" && reviewerFor(d, p.classId).id === me.id);
  const behindCls = classes.filter((k) => coverage(d, k.id).missing.length);
  const next = weekStart(d.today, 1);
  const noPlan = classes.filter((k) => !d.lessonPlans.some((p) => p.classId === k.id && p.week === next && p.status !== "Draft"));
  const items = [
    ...reqs.map((r) => { const short = shortOf(d, r); return { key: r.id, tone: short.length ? "bad" as const : "warn" as const, title: `Supplies for ${r.from}: ${r.subject}`, sub: short.length ? `Short: ${short.map((i) => stockOf(d, i.stockId).name).join(", ")}` : "Everything is in stock", act: short.length ? <Btn kind="pulse" sm onClick={() => { orderSupply(r.id, c.myName); setTold(`Ordered. Told: ${r.from} and the principal (app)`); }}><ShoppingCart size={14} /> Order</Btn> : <Btn kind="ok" sm onClick={() => { issueSupply(r.id, c.myName); setTold(`Issued. Told: ${r.from} (app)`); }}><PackageCheck size={14} /> Issue</Btn> }; }),
    ...plans.map((p) => ({ key: p.id, tone: "warn" as const, title: `Review the lesson plan: ${klass(d, p.classId).name}, ${p.title}`, sub: `${staffOf(d, p.staffId).name} · week of ${nice(p.week)}`, act: <Link className="b-btn line sm" href={`/app/lesson-plans/${p.id}`}>Open</Link> })),
    ...low.map((s) => ({ key: s.id, tone: "bad" as const, title: `Low stock: ${s.name}`, sub: `${s.qty} left, reorder level ${s.reorder}`, act: <Btn sm onClick={() => { reorderStock(s.id, c.myName); setTold("Purchase sent for approval. Told: the principal (app)"); }}><ShoppingCart size={14} /> Reorder</Btn> })),
    ...behindCls.map((k) => ({ key: `cv-${k.id}`, tone: "warn" as const, title: `${k.name} is behind the scheme of work`, sub: coverage(d, k.id).missing.map((o) => `${o.code} (week ${o.week})`).join(", "), act: <Btn sm onClick={() => { const t = staffOf(d, k.teacherId); nudge(t.id, c.myName, `${k.name} is behind the scheme of work: ${coverage(d, k.id).missing.map((o) => o.code).join(", ")}. Please teach these or mark them taught.`); setTold(`Told: ${t.name} (app)`); }}><BellRing size={14} /> Remind</Btn> })),
  ];
  return (
    <Page title={`Aaj, ${nice(d.today, { weekday: "long", day: "numeric", month: "long" })}`} sub={`${me.title}, ${campus(d, me.campusId!).name}: curriculum, lesson plans and supplies.`}>
      <div className="strip">
        <div><small>Supply requests</small><b>{reqs.length}</b></div>
        <div><small>Low stock</small><b className={low.length ? "bad-t" : "ok-t"}>{low.length}</b></div>
        <div><small>Plans to review</small><b>{plans.length}</b></div>
        <div><small>No plan for next week</small><b>{noPlan.length}</b></div>
      </div>
      {told && <Told text={told} />}
      <Box title="Needs you now"><Todo items={items} empty="All clear." /></Box>
      <Box title="Curriculum coverage" action={<Link className="b-btn line sm" href="/app/curriculum">Open</Link>}>
        <div className="rec">{classes.map((k) => { const v = coverage(d, k.id); return <div key={k.id}><span>{k.name}</span><Bar p={v.pct} /><b>{`${v.taught} of ${v.due}`}</b><small>{staffOf(d, k.teacherId).name}</small></div>; })}</div>
      </Box>
      <p className="tiny muted"><Users size={12} /> {`The school day (cover, attendance, homework) is under the School day tab.`}</p>
    </Page>
  );
}
