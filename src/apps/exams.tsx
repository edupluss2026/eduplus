"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Check, Send, Sparkles } from "lucide-react";
import { campus, classAvg, decideReview, klass, level, maxOf, nice, pct, releaseTest, student, topicAvg, total, type Assessment } from "@/lib/data";
import { Bar, Box, Btn, Page, Table, Tag, Tile } from "./kit";
import type { Ctx } from "./scope";

const STAGES: [Assessment["stage"] | "graded", string, string][] = [
  ["scanned", "Scan", "Answer sheets scanned on a phone"],
  ["graded", "Grade", "AI marks against your scheme"],
  ["review", "Review", "Teacher checks the unsure answers"],
  ["released", "Share", "Parents get topics to practise"],
];

export function Exams({ c }: { c: Ctx }) {
  const { d } = c;
  const list = d.assessments.filter((a) => c.classIds.includes(a.classId)).sort((a, b) => (a.stage === "review" ? -1 : 0) - (b.stage === "review" ? -1 : 0) || b.date.localeCompare(a.date));
  const review = list.filter((a) => a.stage === "review");
  return (
    <Page title="Exam intelligence" sub="Paper exams marked question by question. The AI suggests, a teacher decides, and nothing reaches parents before a teacher signs it off.">
      <div className="tiles">
        <Tile label="Tests marked" value={list.length} />
        <Tile label="Waiting for teacher review" value={review.length} tone={review.length ? "down" : undefined} />
        <Tile label="Answers the AI was unsure about" value={review.reduce((n, a) => n + a.reviews.filter((r) => r.final === undefined).length, 0)} note="the only ones a teacher must check" />
        <Tile label="Target" value="48 hours" note="from scanning to parents" />
      </div>
      <Box>
        <Table rows={list} rowKey={(a) => a.id} href={(a) => `/app/exams/${a.id}`} cols={[
          ["Test", (a) => <span><b>{a.title}</b><br /><span className="tiny muted">{nice(a.date)}</span></span>],
          ["Class", (a) => `${klass(d, a.classId).name}${c.campusIds.length > 1 ? `, ${campus(d, klass(d, a.classId).campusId).name}` : ""}`],
          ["Average", (a) => <span className="acts"><Bar p={classAvg(a)} /> {classAvg(a)}%</span>],
          ["Weakest topic", (a) => { const t = a.topics.map((_, i) => topicAvg(a, i)); const i = t.indexOf(Math.min(...t)); return a.topics[i].name; }],
          ["Stage", (a) => a.stage === "review" ? <Tag t="In review" /> : <Tag t="Released" />],
        ]} />
      </Box>
    </Page>
  );
}

function ReviewCard({ a, r, can }: { a: Assessment; r: Assessment["reviews"][number]; can: boolean }) {
  const [pick, setPick] = useState<number | null>(null);
  const s = r.studentId;
  return (
    <div className="item" style={{ display: "grid", gap: 10 }}>
      <div className="acts" style={{ justifyContent: "space-between" }}>
        <b>{r.q} · {a.topics[r.topic].name}</b>
        {r.final !== undefined ? <Tag t={`Teacher: ${r.final} of ${r.max}`} tone="ok" /> : <span className="conf"><AlertCircle size={14} /> AI {Math.round(r.conf * 100)}% sure</span>}
      </div>
      <small className="muted" data-student={s}>Student answer (scanned)</small>
      <div className="answer">{r.answer}</div>
      <div className="scheme"><b>Mark scheme:</b> {r.scheme}</div>
      <div className="acts small"><Sparkles size={15} color="var(--pulse)" /> AI suggests <b>{r.ai} of {r.max}</b>. <span className="muted">{r.why}</span></div>
      {can && r.final === undefined && (
        <div className="acts">
          <Btn kind="ok" sm onClick={() => decideReview(a.id, r.id, r.ai)}><Check size={15} /> Accept {r.ai}</Btn>
          <span className="tiny muted">or give</span>
          <div className="seg">{Array.from({ length: r.max + 1 }, (_, i) => <button key={i} className={pick === i ? "on x" : ""} onClick={() => setPick(i)}>{i}</button>)}</div>
          <Btn sm kind="ink" disabled={pick === null} onClick={() => pick !== null && decideReview(a.id, r.id, pick)}>Save</Btn>
        </div>
      )}
    </div>
  );
}

export function ExamDetail({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const a = d.assessments.find((x) => x.id === id && c.classIds.includes(x.classId));
  if (!a) return <Page title="Not found"><Link className="b-btn line" href="/app/exams"><ArrowLeft size={16} /> Exams</Link></Page>;
  const k = klass(d, a.classId);
  const can = k.teacherId === c.s.id;
  const left = a.reviews.filter((r) => r.final === undefined).length;
  const stageIx = a.stage === "review" ? 2 : 3;
  const ids = Object.keys(a.marks);
  const tAvg = a.topics.map((_, i) => topicAvg(a, i));
  const reteach = a.topics.filter((_, i) => tAvg[i] < 60).map((t) => t.name);
  const agree = a.reviews.length ? pct(a.reviews.filter((r) => r.final === r.ai).length, a.reviews.filter((r) => r.final !== undefined).length || 1) : 0;
  return (
    <Page title={a.title} sub={<>{k.name} · {campus(d, k.campusId).name} · sat {nice(a.date)} · {ids.length} papers</>} actions={<Link className="b-btn line" href="/app/exams"><ArrowLeft size={16} /> Exams</Link>}>
      <div className="pipeline">{STAGES.map(([key, t, sub], i) => <div key={key} className={i < stageIx ? "done" : i === stageIx && a.stage !== "released" ? "now" : i === stageIx ? "done" : ""}><small>Step {i + 1}</small><b>{t}</b><span className="tiny muted">{sub}</span></div>)}</div>
      {a.stage === "review" && (
        <Box title={left ? `${left} of ${a.reviews.length} answers need your check` : "All checked"} action={can ? <Btn kind="pulse" disabled={left > 0} onClick={() => releaseTest(a.id)}><Send size={16} /> Release to parents</Btn> : <span className="tiny muted">Only the class teacher can release</span>}>
          <p className="small muted">The AI marked {ids.length * a.topics.length - a.reviews.length} answers with high confidence. These {a.reviews.length} were unclear, so they come to you first.</p>
          <div className="grid2">{a.reviews.map((r) => <div key={r.id} style={{ display: "grid", gap: 4 }}><b className="small">{student(d, r.studentId)?.name}</b><ReviewCard a={a} r={r} can={can} /></div>)}</div>
        </Box>
      )}
      {a.stage === "released" && a.reviews.length > 0 && <div className="callout"><Check size={17} /><span>Released. Teacher agreed with the AI on {agree}% of the checked answers. Parents now see topic results and a practice plan.</span></div>}
      <div className="grid2">
        <Box title="Class analysis">
          {a.topics.map((t, i) => <div className="kv" key={t.name}><span>{t.name}</span><b className="acts"><Bar p={tAvg[i]} /> {tAvg[i]}%</b></div>)}
          <div className="callout warm"><AlertCircle size={17} /><span>{reteach.length ? `Reteach: ${reteach.join(", ")}.` : "No topic below 60%."} Average {classAvg(a)}%.</span></div>
        </Box>
        <Box title="Results">
          <Table rows={ids.map((sid) => ({ sid, t: total(a, sid) })).sort((x, y) => x.sid.localeCompare(y.sid, undefined, { numeric: true }))} rowKey={(r) => r.sid} href={(r) => `/app/students/${r.sid}`} cols={[
            ["Child", (r) => student(d, r.sid)?.name],
            ["Total", (r) => `${r.t} / ${maxOf(a)}`],
            ["Weakest", (r) => { const m = a.marks[r.sid]; const p = m.map((x, i) => pct(x, a.topics[i].max)); const i = p.indexOf(Math.min(...p)); return <Tag t={`${a.topics[i].name}: ${level(p[i])}`} tone={p[i] < 55 ? "bad" : "info"} />; }],
          ]} />
        </Box>
      </div>
    </Page>
  );
}
