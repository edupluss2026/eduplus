"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { addDays, addPlanSession, campus, klass, mutate, nice, student, uid } from "@/lib/data";
import { Box, Btn, Fld, Page, Table, Tag, Tile } from "./kit";
import { canOpenPlan, plansFor, type Ctx } from "./scope";
import { PlanProgress } from "./growth";

export function Plans({ c }: { c: Ctx }) {
  const { d } = c;
  const list = plansFor(c);
  const [show, setShow] = useState(false);
  const kids = d.students.filter((s) => c.role === "inclusion" || c.role === "office" || c.studentIds.has(s.id));
  const [f, setF] = useState({ studentId: kids[0]?.id ?? "", area: "Maths", gap: "", baseline: "", target: "", strategies: "", schedule: "10 minutes on school days" });
  const save = () => {
    if (!f.gap || !f.target) return;
    mutate((x) => { x.plans.unshift({ id: uid(), ...f, owner: c.myName, start: x.today, review: addDays(x.today, 28), status: "Active", restricted: f.area === "Wellbeing" || f.area === "Attention", sessions: [] }); });
    setShow(false);
  };
  return (
    <Page title="Support plans" sub="Individual learning support plans: a baseline, a target, what we will try, who owns it and when we check." actions={c.role !== "office" && <Btn kind="ink" onClick={() => setShow(!show)}>New support plan</Btn>}>
      <div className="tiles">
        <Tile label="Active" value={list.filter((p) => p.status === "Active").length} />
        <Tile label="Review due" value={list.filter((p) => p.status !== "Closed" && p.review <= d.today).length} tone="down" />
        <Tile label="Closed this term" value={list.filter((p) => p.status === "Closed").length} />
        <Tile label="Restricted" value={list.filter((p) => p.restricted).length} note="wellbeing and attention needs" />
      </div>
      {show && (
        <Box title="New support plan">
          <div className="form">
            <Fld label="Child"><select value={f.studentId} onChange={(e) => setF({ ...f, studentId: e.target.value })}>{kids.slice(0, 200).map((s) => <option key={s.id} value={s.id}>{s.name}, {klass(d, s.classId).name}</option>)}</select></Fld>
            <Fld label="Area"><select value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>{["Maths", "English", "Urdu", "Reading", "Attention", "Wellbeing", "Speech and language"].map((a) => <option key={a}>{a}</option>)}</select></Fld>
            <Fld label="Learning gap"><input value={f.gap} onChange={(e) => setF({ ...f, gap: e.target.value })} placeholder="What is hard right now?" /></Fld>
            <Fld label="Baseline"><input value={f.baseline} onChange={(e) => setF({ ...f, baseline: e.target.value })} placeholder="e.g. 2 of 10 correct" /></Fld>
            <Fld label="Target"><input value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} placeholder="Measurable, short-term" /></Fld>
            <Fld label="Strategies"><input value={f.strategies} onChange={(e) => setF({ ...f, strategies: e.target.value })} placeholder="What will we try?" /></Fld>
            <Fld label="Schedule"><input value={f.schedule} onChange={(e) => setF({ ...f, schedule: e.target.value })} /></Fld>
          </div>
          <p className="tiny muted">Use respectful words: &quot;needs additional support&quot;, never a label. The app does not diagnose any condition.</p>
          <div className="acts"><Btn kind="ink" onClick={save}>Save plan</Btn></div>
        </Box>
      )}
      <Box>
        <Table rows={list} rowKey={(p) => p.id} href={(p) => (canOpenPlan(c, p) ? `/app/plans/${p.id}` : "/app/plans")} cols={[
          ["Child", (p) => canOpenPlan(c, p) ? student(d, p.studentId)?.name : <span className="acts"><Lock size={14} /> Restricted</span>],
          ["Class", (p) => { const s = student(d, p.studentId)!; return `${klass(d, s.classId).name}, ${campus(d, s.campusId).name}`; }],
          ["Area", (p) => canOpenPlan(c, p) ? p.area : "Restricted"],
          ["Owner", (p) => p.owner],
          ["Review", (p) => p.status !== "Closed" && p.review <= d.today ? <Tag t={`${nice(p.review)} due`} tone="bad" /> : nice(p.review)],
          ["Status", (p) => <span className="acts"><Tag t={p.status} />{p.restricted && <Tag t="Restricted" />}</span>],
        ]} />
      </Box>
    </Page>
  );
}

export function PlanDetail({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const p = plansFor(c).find((x) => x.id === id);
  const [note, setNote] = useState("");
  const [score, setScore] = useState("");
  if (!p || !canOpenPlan(c, p)) return <Page title="Restricted"><Box><p className="muted">This support record is restricted. Ask the inclusion lead for access.</p></Box></Page>;
  const s = student(d, p.studentId)!;
  const decide = (status: typeof p.status, text: string) => mutate((x) => { const q = x.plans.find((y) => y.id === p.id)!; q.status = status; q.sessions.push({ date: x.today, note: text, score: "" }); if (status === "Active") q.review = addDays(x.today, 28); });
  return (
    <Page title={`${s.name}: ${p.area}`} sub={<>{klass(d, s.classId).name} · owner {p.owner} · started {nice(p.start)}</>} actions={<Link className="b-btn line" href="/app/plans"><ArrowLeft size={16} /> Plans</Link>}>
      {p.source === "AI" && <div className="callout"><span>Started from the falling-behind analysis. <Link href={`/app/behind/${p.studentId}`}>See the analysis</Link></span></div>}
      {p.restricted && <div className="callout red"><ShieldAlert size={17} /><span>Restricted record. Kept apart from academic records, shared with consent, and every view is logged.</span></div>}
      <div className="grid2">
        <Box title="The plan">
          {[["Learning gap", p.gap], ["Baseline", p.baseline], ["Target", p.target], ["Strategies", p.strategies], ["Schedule", p.schedule], ["Review date", nice(p.review, { weekday: "short", day: "numeric", month: "short" })]].map(([k, v]) => <div className="kv" key={k}><span>{k}</span><b style={{ fontWeight: 600, maxWidth: "65%" }}>{v}</b></div>)}
          <div className="kv"><span>Status</span><b><Tag t={p.status} /></b></div>
        </Box>
        <Box title="Progress against the baseline">
          <div className="list">{p.sessions.map((x, i) => <div key={i} className="item"><span className="grow"><b>{x.score || "Decision"}</b><small>{nice(x.date)} · {x.note}</small></span></div>)}</div>
          {!p.sessions.length && <p className="empty">No sessions logged yet.</p>}
          <div className="form">
            <Fld label="What happened"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Fraction strips, 15 minutes" /></Fld>
            <Fld label="Result"><input value={score} onChange={(e) => setScore(e.target.value)} placeholder="e.g. 5 of 8" /></Fld>
            <Btn kind="ink" onClick={() => { if (note) { addPlanSession(p.id, note, score); setNote(""); setScore(""); } }}>Log session</Btn>
          </div>
        </Box>
      </div>
      <PlanProgress c={c} id={p.id} />
      {p.status !== "Closed" && (
        <Box title="Review decision">
          <p className="small muted">At the review, compare the latest result with the baseline and the target, then decide.</p>
          <div className="acts">
            <Btn onClick={() => decide("Active", "Reviewed: continue for four more weeks.")}>Continue</Btn>
            <Btn onClick={() => decide("Active", "Reviewed: strategies adapted.")}>Adapt</Btn>
            <Btn kind="ok" onClick={() => decide("Closed", "Target met. Plan closed.")}>Close, target met</Btn>
            <Btn onClick={() => decide("Referred", "Referred for specialist advice with parent consent.")}>Refer to a specialist</Btn>
          </div>
        </Box>
      )}
    </Page>
  );
}
