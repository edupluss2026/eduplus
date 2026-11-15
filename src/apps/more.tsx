"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Award, CalendarDays, CalendarPlus, ExternalLink, Globe2, Medal, PartyPopper, Printer, Sparkles, Trophy, Wand2 } from "lucide-react";
import {
  PERIODS, QS_PARTS, addDays, autoCover, campus, contribution, coverKey, feedbackFor, decideLeave, klass, mutate, nice, onLeave, quality, requestLeave, setCover, staffOf, student, todaySlots, uid,
  type Activity, type Staff,
} from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tag, Tile, Who } from "./kit";
import { Kids, useKid } from "./parent";
import type { Ctx } from "./scope";

/* ---------- Timetable and substitute cover (principal) ---------- */
export function TimetablePage({ c }: { c: Ctx }) {
  const { d } = c;
  const [cid, setCid] = useState(c.campusIds[0]);
  const slots = todaySlots(d, cid);
  const cls = d.classes.filter((k) => k.campusId === cid);
  const teachers = d.staff.filter((t) => t.campusId === cid && t.role === "teacher");
  const away = d.staff.filter((t) => t.campusId === cid && onLeave(d, t.id));
  const gaps = slots.filter((s) => s.away);
  const open = gaps.filter((s) => !s.cover);
  const requests = d.leaves.filter((l) => l.status === "Requested" && staffOf(d, l.staffId).campusId === cid);
  const freeAt = (p: number) => teachers.filter((t) => !onLeave(d, t.id) && !slots.some((s) => s.period === p && s.teaching === t.id));
  return (
    <Page title="Timetable and cover" sub="Who teaches which class and when. When a teacher is on leave, the empty periods are found and given to a free teacher, and it appears in their account."
      actions={c.campusIds.length > 1 ? <select className="sel" value={cid} onChange={(e) => setCid(e.target.value)}>{c.campusIds.map((id) => <option key={id} value={id}>{campus(d, id).name}</option>)}</select> : undefined}>
      <div className="tiles">
        <Tile label="On leave today" value={away.length} note={away.map((t) => t.name).join(", ") || "Everyone is in"} />
        <Tile label="Periods to cover" value={gaps.length} note={`${gaps.length - open.length} covered`} />
        <Tile label="Still uncovered" value={open.length} note={open.length ? "Assign cover before the period starts" : "Every period has a teacher"} tone={open.length ? "down" : "up"} />
        <Tile label="Leave requests" value={requests.length} note="waiting for you" />
      </div>
      {open.length > 0 && (
        <div className="callout warm"><Wand2 size={17} /><span className="grow"><b>{open.length} periods have no teacher.</b> EduPulse picks a free teacher with the lightest load for each one. You can change any choice after.</span>
          <Btn kind="pulse" onClick={() => autoCover(cid, c.myName)}><Wand2 size={15} /> Assign cover</Btn></div>
      )}
      {requests.length > 0 && (
        <Box title="Leave requests">
          <Table rows={requests} rowKey={(l) => l.id} cols={[
            ["Teacher", (l) => <Who name={staffOf(d, l.staffId).name} sub={staffOf(d, l.staffId).title} />],
            ["Date", (l) => nice(l.date, { weekday: "short", day: "numeric", month: "short" })],
            ["Reason", (l) => l.reason],
            ["Periods affected", (l) => slots.filter((s) => s.teacherId === l.staffId).length],
            ["", (l) => <span className="acts"><Btn sm kind="ok" onClick={() => decideLeave(l.id, "Approved")}>Approve</Btn><Btn sm onClick={() => decideLeave(l.id, "Declined")}>Decline</Btn></span>],
          ]} />
        </Box>
      )}
      <Box title={`Today, ${nice(d.today, { weekday: "long", day: "numeric", month: "short" })}`}>
        <div className="tbl tt"><table>
          <thead><tr><th>Period</th>{cls.map((k) => <th key={k.id}>{k.name.replace("Class ", "")}</th>)}</tr></thead>
          <tbody>{PERIODS.map((time, p) => (
            <tr key={p}>
              <td><b>{p + 1}</b><br /><span className="tiny muted">{time}</span></td>
              {cls.map((k) => {
                const s = slots.find((x) => x.classId === k.id && x.period === p)!;
                if (!s.teacherId) return <td key={k.id} className="tt-free"><span className="tiny">{s.subject}</span></td>;
                if (!s.away) return <td key={k.id}><b className="small">{s.subject}</b><br /><span className="tiny muted">{staffOf(d, s.teacherId).name}</span></td>;
                return (
                  <td key={k.id} className={s.cover ? "tt-cover" : "tt-gap"}>
                    <b className="small">{s.subject}</b><br /><span className="tiny strike">{staffOf(d, s.teacherId).name}</span>
                    <select aria-label={`Cover for ${k.name}, period ${p + 1}`} value={s.cover ?? ""} onChange={(e) => setCover(coverKey(s), e.target.value)}>
                      <option value="">No cover yet</option>
                      {[...freeAt(p), ...(s.cover ? [staffOf(d, s.cover)] : [])].filter((t, i, a) => a.findIndex((x) => x.id === t.id) === i).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </td>
                );
              })}
            </tr>
          ))}</tbody>
        </table></div>
        <p className="tiny muted">Grey periods are library, games or lab. Red needs cover, green is covered. The Montessori class keeps its own teacher all day.</p>
      </Box>
    </Page>
  );
}

/* ---------- The teacher's own day and leave ---------- */
export function MyTimetable({ c }: { c: Ctx }) {
  const { d } = c;
  const me = staffOf(d, c.s.id);
  const slots = todaySlots(d, me.campusId!);
  const mine = PERIODS.map((time, p) => ({ p, time, s: slots.find((x) => x.period === p && x.teaching === me.id) }));
  const [f, setF] = useState({ date: addDays(d.today, 1), reason: "" });
  const [sent, setSent] = useState(false);
  const leaves = d.leaves.filter((l) => l.staffId === me.id);
  return (
    <Page title="My timetable" sub={nice(d.today, { weekday: "long", day: "numeric", month: "long" })}>
      <Box title="Today">
        <ul className="list">{mine.map(({ p, time, s }) => (
          <li key={p} className="item">
            <span className={`ic ${s && s.teacherId !== me.id ? "warn" : ""}`}><b className="small">{p + 1}</b></span>
            <span className="grow">{s ? <><b>{klass(d, s.classId).name} · {s.subject}</b><small>{time}{s.teacherId !== me.id ? ` · cover for ${staffOf(d, s.teacherId!).name}` : ""}</small></> : <><b className="muted">Free period</b><small>{time}</small></>}</span>
            {s && s.teacherId !== me.id && <Tag t="Cover" tone="warn" />}
          </li>
        ))}</ul>
      </Box>
      <Box title="Apply for leave">
        <div className="form">
          <Fld label="Date"><input type="date" min={d.today} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Fld>
          <Fld label="Reason"><input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="e.g. Medical appointment" /></Fld>
          <Btn kind="ink" onClick={() => { if (!f.reason.trim()) return; requestLeave(me.id, f.date, f.reason.trim()); setF({ ...f, reason: "" }); setSent(true); }}><CalendarPlus size={15} /> Send to principal</Btn>
        </div>
        {sent && <p className="small ok-t">Sent. Your principal approves it, and your periods are covered for you.</p>}
        {leaves.length > 0 && <Table rows={leaves} rowKey={(l) => l.id} cols={[["Date", (l) => nice(l.date)], ["Reason", (l) => l.reason], ["Status", (l) => <Tag t={l.status} tone={l.status === "Approved" ? "ok" : l.status === "Declined" ? "bad" : "warn"} />]]} />}
      </Box>
    </Page>
  );
}

/* ---------- Teacher quality score and appraisal ---------- */
const BAND_TONE: Record<string, string> = { Outstanding: "ok", Good: "info", "Needs support": "warn", Concern: "bad" };

export function Performance({ c }: { c: Ctx }) {
  const { d } = c;
  const rows = d.staff.filter((t) => (t.role === "teacher" || t.role === "montessori") && c.campusIds.includes(t.campusId!)).map((t) => ({ t, q: quality(d, t) })).sort((a, b) => b.q.score - a.q.score);
  const avg = Math.round(rows.reduce((n, r) => n + r.q.score, 0) / (rows.length || 1));
  return (
    <Page title="Teacher performance" sub="A quality score for every teacher, built from records: lesson logs, homework checks, results, attendance, parent ratings and student feedback.">
      <div className="tiles">
        <Tile label="Average quality score" value={avg} note="out of 100" />
        {["Outstanding", "Good", "Needs support", "Concern"].map((b) => <Tile key={b} label={b} value={rows.filter((r) => r.q.band === b).length} note="teachers" tone={b === "Concern" && rows.some((r) => r.q.band === b) ? "down" : undefined} />)}
      </div>
      <Box title="Scores" action={<span className="tiny muted">How it is worked out: {QS_PARTS.map((p) => `${p.label.toLowerCase()} ${d.weights[p.key] ?? 0}%`).join(", ")}</span>}>
        <Table rows={rows} rowKey={(r) => r.t.id} href={(r) => `/app/performance/${r.t.id}`} cols={[
          ["Teacher", (r) => <Who name={r.t.name} sub={`${r.t.title}${c.campusIds.length > 1 ? ` · ${campus(d, r.t.campusId!).name}` : ""}`} />],
          ["Score", (r) => <b className="qs">{r.q.score}</b>],
          ["Band", (r) => <Tag t={r.q.band} tone={BAND_TONE[r.q.band]} />],
          ["Lessons", (r) => <Bar p={r.q.parts.lessons} />],
          ["Homework", (r) => <Bar p={r.q.parts.homework} />],
          ["Results", (r) => <Bar p={r.q.parts.progress} />],
          ["Parents", (r) => <Bar p={r.q.parts.parents} />],
          ["Students", (r) => <Bar p={r.q.parts.feedback} />],
        ]} />
      </Box>
    </Page>
  );
}

export function Scorecard({ c, id }: { c: Ctx; id?: string }) {
  const { d } = c;
  const t = d.staff.find((x) => x.id === (id ?? c.s.id) && c.campusIds.includes(x.campusId ?? ""));
  if (!t) return <Page title="Not found"><Link className="b-btn line" href="/app/performance"><ArrowLeft size={16} /> All teachers</Link></Page>;
  const q = quality(d, t);
  const q_ = d.requests.filter((x) => x.owner === t.name && x.kind !== "Supply");
  const ids = d.classes.filter((k) => k.teacherId === t.id).map((k) => k.id);
  const hw = d.homework.filter((h) => ids.includes(h.classId));
  const rec = q.band === "Outstanding" ? "Recommended for the top increment and a mentoring role." : q.band === "Good" ? "Recommended for the standard increment." : q.band === "Needs support" ? "Standard increment, with a support plan agreed for next term." : "Increment held pending a support plan and a review in one term.";
  const cb = contribution(d, t);
  const contrib: [string, number | string][] = [
    ["Additional classes conducted", `${cb.extra} (${cb.extraHours} hours)`],
    ["Remedial classes planned and conducted", `${cb.remedial} of ${Math.max(cb.remedialPlanned, cb.remedial)}`],
    ["Students supported with extra help", cb.supported],
    ["Parent queries resolved", q_.filter((x) => x.status === "Resolved" && x.kind === "Request").length],
    ["Parent complaints closed", q_.filter((x) => x.status === "Resolved" && x.kind === "Complaint").length],
    ["Lesson plans submitted and taught", `${t.lessonsDone} of ${t.lessonsDue}`],
    ["Homework set and checked", `${hw.filter((h) => h.checked).length} of ${hw.length}`],
    ["Activities and competitions led", d.activities.filter((a) => a.by === t.name && a.date <= d.today).length + d.competitions.filter((x) => x.sharedBy === t.name).length],
  ];
  return (
    <Page title={id ? t.name : "My performance"} sub={`${t.title} · ${campus(d, t.campusId!).name} · academic year to date`}
      actions={<span className="acts">{id && <Link className="b-btn line" href="/app/performance"><ArrowLeft size={16} /> All teachers</Link>}<Btn onClick={() => window.print()}><Printer size={15} /> Print annual report</Btn></span>}>
      <div className="grid2">
        <Box title="Quality score">
          <div className="qs-big"><b>{q.score}</b><span>out of 100</span><Tag t={q.band} tone={BAND_TONE[q.band]} /></div>
          {QS_PARTS.map((p) => (
            <div key={p.key} className="qs-row"><span>{p.label} <small className="muted">· {d.weights[p.key] ?? 0}%</small></span><Bar p={q.parts[p.key]} /><b>{q.parts[p.key]}</b></div>
          ))}
        </Box>
        <Box title="Student feedback, each quarter">
          <div className="fb">{feedbackFor(d, t).map((f) => <div key={f.q}><small>{f.q}</small><b>{f.score}</b><span className="tiny muted">of 5 · {f.responses} students</span></div>)}
            <div className="fb-next"><small>Q3</small><b>—</b><span className="tiny muted">opens {nice(addDays(d.today, 21))}</span></div></div>
          <p className="small muted">Students answer five short questions each quarter. Answers are anonymous and kept in the teacher&apos;s profile.</p>
          <div className="callout"><Award size={17} /><span><b>Appraisal (linked to HR):</b> {rec}</span></div>
        </Box>
      </div>
      <Box title="Annual contribution record">
        <div className="contrib">{contrib.map(([k, v]) => <div key={k}><b>{v}</b><span>{k}</span></div>)}</div>
      </Box>
    </Page>
  );
}

/* ---------- Parent: activities and competitions ---------- */
const KIND_ICON: Record<Activity["kind"], typeof Sparkles> = { "Class activity": Sparkles, Project: Medal, Competition: Trophy, Achievement: Award, Event: PartyPopper };

export function ParentActivities({ c }: { c: Ctx }) {
  const { d } = c;
  const { kids, kid, setId } = useKid(c);
  if (!kid) return null;
  const list = d.activities.filter((a) => a.classId === kid.classId);
  const past = list.filter((a) => a.date <= d.today).sort((a, b) => b.date.localeCompare(a.date));
  const next = list.filter((a) => a.date > d.today).sort((a, b) => a.date.localeCompare(b.date));
  const mine = d.activities.filter((a) => a.studentIds?.includes(kid.id));
  const wins = d.competitions.flatMap((x) => x.results.filter((r) => r.studentId === kid.id).map((r) => ({ ...r, name: x.name })));
  const first = kid.name.split(" ")[0];
  return (
    <Page title="Activities" sub={`What ${first} did in class, and what is coming up`}>
      <Kids kids={kids} value={kid.id} onChange={setId} />
      {(mine.length > 0 || wins.length > 0) && (
        <div className="callout warm"><Trophy size={17} /><span className="grow"><b>{first}&apos;s achievements</b>
          {mine.map((a) => <span key={a.id} className="ach">{a.title} <Link href={`/app/certificate/${a.id}~${kid.id}`}>Certificate</Link></span>)}
          {d.competitions.filter((x) => x.results.some((r) => r.studentId === kid.id)).map((x) => <span key={x.id} className="ach">{x.name}: {x.results.find((r) => r.studentId === kid.id)!.result} <Link href={`/app/certificate/${x.id}~${kid.id}`}>Certificate</Link></span>)}
        </span></div>
      )}
      <div className="grid2">
        <Box title="In class">
          <ul className="feed">{past.map((a) => { const I = KIND_ICON[a.kind]; return (
            <li key={a.id}><span className={`feed-ic k-${a.kind.split(" ")[0].toLowerCase()}`}><I size={18} /></span>
              <div><b>{a.title}</b><p>{a.text}</p><small className="muted">{a.kind} · {nice(a.date, { weekday: "short", day: "numeric", month: "short" })} · {a.by}</small></div></li>
          ); })}</ul>
        </Box>
        <Box title="Coming up">
          {next.length ? <ul className="list">{next.map((a) => (
            <li key={a.id} className="item"><span className="ic"><CalendarDays size={17} /></span><span className="grow"><b>{a.title}</b><small>{nice(a.date, { weekday: "long", day: "numeric", month: "long" })} · {a.text}</small></span></li>
          ))}</ul> : <p className="muted small">Nothing planned yet.</p>}
          <Link href="/app/competitions" className="item comp-cta"><span className="ic warn"><Globe2 size={17} /></span><span className="grow"><b>{d.competitions.filter((x) => x.grades.includes(klass(d, kid.classId).grade)).length} competitions open for {first}</b><small>National and international, with deadlines and how to prepare</small></span></Link>
        </Box>
      </div>
    </Page>
  );
}

export function Competitions({ c }: { c: Ctx }) {
  const { d } = c;
  const parent = c.role === "parent" || c.role === "student";
  const kidState = useKid(c);
  const kid = parent ? kidState.kid : undefined;
  const grade = kid ? klass(d, kid.classId).grade : undefined;
  const list = d.competitions.filter((x) => !grade || x.grades.includes(grade)).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const [f, setF] = useState({ name: "", org: "", deadline: addDays(d.today, 20), fee: "Free", url: "" });
  const share = () => {
    if (!f.name.trim()) return;
    const me = staffOf(d, c.s.id) as Staff;
    mutate((x) => { x.competitions.unshift({ id: uid(), name: f.name.trim(), org: f.org.trim() || "—", country: "International", recognition: "Shared by a teacher", ages: "All", grades: ["4", "6", "8"], deadline: f.deadline, fee: f.fee, url: f.url.trim(), prep: "Details from the teacher in class.", sharedBy: me.name, interested: [], results: [] }); });
    setF({ ...f, name: "", org: "", url: "" });
  };
  return (
    <Page title="Competitions and opportunities" sub={parent ? "National and international competitions chosen by teachers for this age group. Register your interest and the teacher sends the preparation tasks." : "Competitions teachers have found for each age group, and who wants to take part."}>
      {parent && kid && <Kids kids={kidState.kids} value={kid.id} onChange={kidState.setId} />}
      {!parent && c.role === "teacher" && (
        <Box title="Share a competition">
          <div className="form">
            <Fld label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. International Robotics Challenge" /></Fld>
            <Fld label="Organiser"><input value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} /></Fld>
            <Fld label="Deadline"><input type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Fld>
            <Fld label="Fee"><input value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value })} /></Fld>
            <Fld label="Website"><input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://" /></Fld>
            <Btn kind="ink" onClick={share}>Share with parents</Btn>
          </div>
        </Box>
      )}
      <Box title="Calendar of deadlines">
        <div className="cal">{[...new Set(list.map((x) => x.deadline.slice(0, 7)))].map((m) => (
          <div key={m} className="cal-m"><h3>{nice(m + "-15", { month: "long", year: "numeric" })}</h3>
            <ul>{list.filter((x) => x.deadline.startsWith(m)).map((x) => <li key={x.id}><span className="cal-d">{nice(x.deadline, { day: "numeric" })}<small>{nice(x.deadline, { weekday: "short" })}</small></span><span className="grow"><b>{x.name}</b> <span className="tiny muted">· {x.fee}</span></span></li>)}</ul>
          </div>
        ))}</div>
      </Box>
      <div className="comp-grid">
        {list.map((x) => {
          const days = Math.round((new Date(x.deadline).getTime() - new Date(d.today).getTime()) / 864e5);
          const inn = kid ? x.interested.includes(kid.id) : false;
          return (
            <section key={x.id} className="box comp">
              <div className="comp-h"><span className="feed-ic k-competition"><Trophy size={18} /></span><div><h3>{x.name}</h3><small className="muted">{x.org} · {x.country}</small></div></div>
              <div className="kv"><span>Recognition</span><b>{x.recognition}</b></div>
              <div className="kv"><span>Ages</span><b>{x.ages} · classes {x.grades.join(", ")}</b></div>
              <div className="kv"><span>Register by</span><b className={days <= 10 ? "bad-t" : ""}>{nice(x.deadline, { day: "numeric", month: "short" })} ({days} days)</b></div>
              <div className="kv"><span>Fee</span><b>{x.fee}</b></div>
              <p className="small">{x.prep}</p>
              <div className="acts">
                {x.url && <a className="b-btn line sm" href={x.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Website</a>}
                {parent && kid && (inn ? <Tag t="Interest registered" tone="ok" /> : <Btn sm kind="pulse" onClick={() => mutate((z) => {
                  z.competitions.find((y) => y.id === x.id)!.interested.push(kid.id);
                  const t = staffOf(z, klass(z, kid.classId).teacherId);
                  z.nudges.unshift({ id: uid(), staffId: t.id, by: c.myName, text: `${kid.name} wants to enter ${x.name}. Please share the preparation tasks.`, at: z.today });
                })}>Register interest</Btn>)}
                {!parent && <span className="tiny muted">{x.interested.length} interested{x.interested.length ? `: ${x.interested.map((s) => student(d, s)?.name.split(" ")[0]).join(", ")}` : ""} · shared by {x.sharedBy}</span>}
              </div>
            </section>
          );
        })}
      </div>
    </Page>
  );
}
