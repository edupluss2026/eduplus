"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Gavel, Info, ShieldAlert } from "lucide-react";
import { addDays, campus, closeFlag, decide, klass, nice, staffOf, student, updateFlag, type FlagCat, type FlagStatus } from "@/lib/data";
import { Box, Btn, Fld, Page, Table, Tabs, Tag } from "./kit";
import { flagsFor, type Ctx } from "./scope";

const CATS: (FlagCat | "All")[] = ["All", "Academic", "Attendance", "Homework", "Teacher operations", "School operations", "Parent service", "Admissions", "Fees", "Wellbeing"];

export function Flags({ c, cat }: { c: Ctx; cat?: string }) {
  const { d } = c;
  const all = flagsFor(c);
  const cats = CATS.filter((k) => k === "All" || all.some((f) => f.cat === k));
  const [tab, setTab] = useState<string>(cat && cats.includes(cat as FlagCat) ? cat : "All");
  const [show, setShow] = useState("Open");
  const list = all
    .filter((f) => tab === "All" || f.cat === tab)
    .filter((f) => (show === "Open" ? f.status !== "Resolved" && f.status !== "Dismissed" : f.status === "Resolved" || f.status === "Dismissed"))
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Page title="Early warnings" sub="Patterns that may need a person to look. A flag is a prompt for review, not a conclusion about a child or family.">
      <Tabs items={cats} value={tab} onChange={setTab} />
      <Box action={<div className="seg">{["Open", "Closed"].map((s) => <button key={s} className={show === s ? "on x" : ""} onClick={() => setShow(s)}>{s}</button>)}</div>} title={`${list.length} ${show.toLowerCase()}`}>
        <Table rows={list} rowKey={(f) => f.id} href={(f) => `/app/flags/${f.id}`} empty="Nothing here." cols={[
          ["Signal", (f) => <span><b>{f.title}</b><br /><span className="tiny muted">{f.evidence[0]}</span></span>],
          ["Type", (f) => <Tag t={f.cat} />],
          ["Campus", (f) => campus(d, f.campusId).name],
          ["Responsible", (f) => f.owner],
          ["Identified", (f) => nice(f.created)],
          ["Due", (f) => f.due < d.today && show === "Open" ? <Tag t={`${nice(f.due)} late`} tone="bad" /> : nice(f.due)],
          ["Status", (f) => <span className="acts"><Tag t={f.status} />{!f.verified && <span className="tiny muted">signal</span>}</span>],
        ]} />
      </Box>
    </Page>
  );
}

const NEXT: Record<FlagStatus, FlagStatus[]> = { New: ["In review"], "In review": ["Action planned", "Resolved"], "Action planned": ["Resolved"], Resolved: [], Dismissed: [] };

export function FlagDetail({ c, id }: { c: Ctx; id: string }) {
  const { d } = c;
  const f = flagsFor(c).find((x) => x.id === id);
  const [note, setNote] = useState("");
  const [owner, setOwner] = useState("");
  if (!f) return <Page title="Flag not found"><Link className="b-btn line" href="/app/flags"><ArrowLeft size={16} /> All flags</Link></Page>;
  const s = f.studentId ? student(d, f.studentId) : undefined;
  const staffNames = d.staff.filter((x) => x.role !== "parent" && (!x.campusId || x.campusId === f.campusId)).map((x) => x.name);
  const act = (status: FlagStatus, text: string) => { updateFlag(f.id, c.myName, { status }, note.trim() || text); setNote(""); };
  const closed = f.status === "Resolved" || f.status === "Dismissed";
  return (
    <Page title={f.title} sub={<>{f.cat} · {campus(d, f.campusId).name} · raised {nice(f.created)}</>} actions={<Link className="b-btn line" href="/app/flags"><ArrowLeft size={16} /> All flags</Link>}>
      {!f.verified && <div className="callout warm"><Info size={17} /><span><b>Automated signal.</b> The system noticed a pattern. A person needs to confirm it before anyone acts.</span></div>}
      {f.cat === "Wellbeing" && <div className="callout red"><ShieldAlert size={17} /><span>Restricted record. Only the inclusion lead, the principal and the class teacher can open it, and this view is logged.</span></div>}
      <div className="grid2">
        <Box title="Why this was raised">
          <ul className="list">{f.evidence.map((e) => <li key={e} className="item"><span className="grow">{e}</span></li>)}</ul>
          {s && <Link className="b-btn line" href={`/app/students/${s.id}`}>Open {s.name}&apos;s record</Link>}
        </Box>
        <Box title="Ownership">
          <div className="kv"><span>Status</span><b><Tag t={f.status} /></b></div>
          <div className="kv"><span>Responsible</span><b>{f.owner}</b></div>
          <div className="kv"><span>Identified</span><b>{nice(f.created)}</b></div>
          <div className="kv"><span>Action required</span><b>{f.action ?? "Review the evidence"}</b></div>
          {f.taken && <div className="kv"><span>Action taken</span><b>{f.taken}</b></div>}
          {f.closedOn && <div className="kv"><span>Closed on</span><b>{nice(f.closedOn)}</b></div>}
          <div className="kv"><span>Due</span><b>{nice(f.due, { weekday: "short", day: "numeric", month: "short" })}{f.due < d.today && !closed ? " (late)" : ""}</b></div>
          <div className="kv"><span>Next step</span><b>{f.status === "New" ? "Review the evidence" : f.status === "In review" ? "Agree an action or close" : f.status === "Action planned" ? "Check the action worked" : "None"}</b></div>
        </Box>
      </div>
      {!closed && s && f.cat === "Homework" && f.status !== "Action planned" && (c.role === "principal" || c.role === "office") && (() => {
        const teacher = staffOf(d, klass(d, s.classId).teacherId);
        const first = s.name.split(" ")[0];
        const opts: [string, string, string, string | undefined][] = [
          ["Talk to the class teacher", `Teacher to follow up on ${first}'s missing homework`, teacher.name, undefined],
          ["Call the parents", `Principal to call the parents about ${first}'s homework`, c.myName, `The principal will call you about ${first}'s missing homework this week.`],
          ["Arrange counselling", `Counselling session for ${first} with the wellbeing lead`, "Dr Rabia Naqvi", `We have arranged a short counselling session for ${first}. We will share how it went.`],
        ];
        return (
          <Box title={<span className="acts"><Gavel size={18} /> Principal&apos;s decision</span>}>
            <p className="small muted">Repeated missing homework is not just a record. Choose who acts, and the system tracks it until it is closed.</p>
            <div className="acts">{opts.map(([label, action, owner, tell]) => <Btn key={label} kind="ink" onClick={() => decide(f.id, c.myName, action, owner, tell)}>{label}</Btn>)}</div>
          </Box>
        );
      })()}
      {!closed && (
        <Box title="Act on it">
          <div className="form">
            <Fld label="Note for the record"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you check or decide?" /></Fld>
            <Fld label="Hand to someone else">
              <select value={owner} onChange={(e) => setOwner(e.target.value)}><option value="">Keep with {f.owner}</option>{staffNames.filter((n) => n !== f.owner).map((n) => <option key={n}>{n}</option>)}</select>
            </Fld>
          </div>
          <div className="acts">
            {NEXT[f.status].map((st) => <Btn key={st} kind={st === "Resolved" ? "ok" : "ink"} onClick={() => st === "Resolved" ? (note.trim() ? (closeFlag(f.id, c.myName, note.trim()), setNote("")) : alert("Write the action taken in the note, then close.")) : act(st, st === "In review" ? "Reviewed the evidence." : st === "Action planned" ? "Action agreed." : "Closed after follow-up.")}>{st === "In review" ? "Confirm and review" : st === "Action planned" ? "Action planned" : "Mark resolved"}</Btn>)}
            {owner && <Btn onClick={() => { updateFlag(f.id, c.myName, { owner, due: addDays(d.today, 2) }, note.trim() || `Handed to ${owner}.`); setOwner(""); setNote(""); }}>Hand over</Btn>}
            <Btn onClick={() => { if (!note.trim()) return alert("Add a short reason before dismissing."); act("Dismissed", note); }}>Dismiss with reason</Btn>
          </div>
        </Box>
      )}
      <Box title="History">
        <ul className="list">{[...f.log].reverse().map((l, i) => <li key={i} className="item"><span className="grow"><b>{l.text}</b><small>{l.by} · {nice(l.at)}</small></span></li>)}</ul>
      </Box>
    </Page>
  );
}
