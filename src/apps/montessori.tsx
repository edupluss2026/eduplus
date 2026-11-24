"use client";
import { useState } from "react";
import { CheckCircle2, Clock, Info, PackagePlus } from "lucide-react";
import { MILESTONES, THEMES, addDays, coordinatorOf, klass, mutate, nice, uid, type ObsStatus } from "@/lib/data";
import { Box, Btn, Page, Table, Tag, Tile } from "./kit";
import type { Ctx } from "./scope";

const COLORS = ["#2c416f", "#ff5b4d", "#12976f", "#ffb93c", "#7a5af5", "#e0443a", "#1e88c7", "#5f6880", "#13203b"];

export function Planner({ c }: { c: Ctx }) {
  const { d } = c;
  const k = klass(d, c.classIds[0]);
  const items = d.planner;
  const used = items.reduce((n, i) => n + (i.status === "done" ? i.mins ?? i.est : 0), 0);
  const planned = items.reduce((n, i) => n + i.est, 0);
  const left = 240 - used - items.filter((i) => i.status === "todo").reduce((n, i) => n + i.est, 0);
  const deferredCount: Record<string, number> = {};
  for (const h of d.plannerHistory) for (const n of h.deferred) deferredCount[n] = (deferredCount[n] ?? 0) + 1;
  const often = Object.entries(deferredCount).sort((a, b) => b[1] - a[1])[0];
  const set = (id: string, patch: Partial<(typeof items)[number]>) => mutate((x) => { Object.assign(x.planner.find((i) => i.id === id)!, patch); });
  return (
    <Page title="Today's flow" sub={`${k.name} · ${d.students.filter((s) => s.classId === k.id).length} children · 8:00 to 12:00 · a sequence you lead, not a fixed timetable`}>
      <div className="tiles">
        <Tile label="Time used" value={`${used} min`} note={`of 240 in today's session`} />
        <Tile label="Still planned" value={`${planned - used} min`} note={left < 0 ? `${-left} min more than the time left` : `${left} min spare`} tone={left < 0 ? "down" : undefined} />
        <Tile label="Done" value={`${items.filter((i) => i.status === "done").length} of ${items.length}`} />
        {often && <Tile label="Most often left out" value={often[0].split(",")[0]} note={`${often[1]} of the last 5 days`} tone="down" />}
      </div>
      <Box title="Where the 240 minutes go">
        <div className="time-bar">{items.map((i, n) => <i key={i.id} style={{ flex: i.mins ?? i.est, background: COLORS[n], opacity: i.status === "deferred" ? 0.25 : 1 }} title={`${i.name}: ${i.mins ?? i.est} min`}>{(i.mins ?? i.est) >= 25 ? `${i.mins ?? i.est}m` : ""}</i>)}</div>
        <p className="tiny muted">Pale blocks were moved to another day. Seeing this every day shows which areas keep losing time.</p>
      </Box>
      <Box title="Activities">
        <Table rows={items} rowKey={(i) => i.id} cols={[
          ["Activity", (i) => <b>{i.name}</b>],
          ["Planned", (i) => `${i.est} min`],
          ["Actual", (i) => i.status === "done" ? <select className="inp" style={{ width: 96 }} value={i.mins ?? i.est} onChange={(e) => set(i.id, { mins: Number(e.target.value) })}>{[5, 10, 15, 20, 25, 30, 40, 45, 60, 75].map((m) => <option key={m} value={m}>{m} min</option>)}</select> : ""],
          ["", (i) => <div className="seg">
            <button className={i.status === "done" ? "on yes" : ""} onClick={() => set(i.id, { status: "done", mins: i.mins ?? i.est })}>Done</button>
            <button className={i.status === "deferred" ? "on partly" : ""} onClick={() => set(i.id, { status: "deferred" })}>Move</button>
            <button className={i.status === "todo" ? "on x" : ""} onClick={() => set(i.id, { status: "todo" })}>To do</button>
          </div>],
        ]} />
      </Box>
    </Page>
  );
}

const SHORT: Record<ObsStatus, string> = { Achieved: "A", Emerging: "E", "Not yet": "N", "Not assessed": "–" };
const ORDER: ObsStatus[] = ["Not assessed", "Not yet", "Emerging", "Achieved"];

export function Observations({ c }: { c: Ctx }) {
  const { d } = c;
  const kids = d.students.filter((s) => s.classId === c.classIds[0]);
  const all = MILESTONES.flatMap((g) => g.items);
  const cycle = (sid: string, m: string) => mutate((x) => { const cur = x.obs[sid][m] ?? "Not assessed"; x.obs[sid][m] = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]; });
  return (
    <Page title="Observations" sub="Tap a cell to move it along: not assessed, not yet, emerging, achieved. Each child is recorded on their own, even in a group activity.">
      <div className="legend">{ORDER.map((o) => <span key={o}><i className={`o-${o.replace(" ", "-")}`} /> {o}</span>)}</div>
      <Box>
        <div className="mgrid">
          <table>
            <thead><tr><th>Child</th>{all.map((m) => <th key={m} className="rot">{m}</th>)}<th>Achieved</th></tr></thead>
            <tbody>
              {kids.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.name}</b></td>
                  {all.map((m) => { const v = d.obs[s.id]?.[m] ?? "Not assessed"; return <td key={m}><button className={`o-${v.replace(" ", "-")}`} title={`${s.name}: ${m}: ${v}`} onClick={() => cycle(s.id, m)}>{SHORT[v]}</button></td>; })}
                  <td>{all.filter((m) => d.obs[s.id]?.[m] === "Achieved").length}/{all.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>
      <Box title="Class picture">
        <Table rows={all} rowKey={(m) => m} cols={[
          ["Milestone", (m) => m],
          ["Achieved", (m) => kids.filter((s) => d.obs[s.id]?.[m] === "Achieved").length],
          ["Emerging", (m) => kids.filter((s) => d.obs[s.id]?.[m] === "Emerging").length],
          ["Not yet", (m) => { const n = kids.filter((s) => d.obs[s.id]?.[m] === "Not yet").length; return n >= 4 ? <Tag t={`${n}: plan small-group work`} tone="bad" /> : n; }],
          ["Not assessed", (m) => kids.filter((s) => (d.obs[s.id]?.[m] ?? "Not assessed") === "Not assessed").length],
        ]} />
      </Box>
    </Page>
  );
}

const WEEK: Record<string, { acts: string[]; supplies: string }> = {
  Transport: { acts: ["Circle time: how do we get to school?", "Phonics: letters m to s with picture cards", "Numeracy: count wheels on toy cars", "Art: paper-plate steering wheels", "Practical life: sorting vehicles by type", "Outdoor: traffic-light game"], supplies: "6 tubs of playdough, 40 tracing sheets (m to s), 13 paper plates, toy cars set" },
  Seasons: { acts: ["Circle time: what is the weather today?", "Phonics: letters t to z", "Numeracy: sort leaves by size and count", "Art: leaf printing", "Sensorial: warm and cold boxes", "Outdoor: nature walk"], supplies: "Poster paint (4 colours), 40 tracing sheets (t to z), magnifying glasses" },
  "My family": { acts: ["Circle time: my family photo", "Writing: my name and my mother's name", "Numeracy: how many people at home", "Art: family tree with handprints", "Practical life: setting a table", "Music: family song"], supplies: "Chart paper, washable paint, plastic plates and cups set" },
  "Animals and their homes": { acts: ["Circle time: where do animals live?", "Phonics: animal sounds and first letters", "Numeracy: count legs", "Art: paper-bag puppets", "Sensorial: feel the texture box", "Outdoor: animal walks"], supplies: "13 paper bags, googly eyes, felt pieces" },
  "Fruits and vegetables": { acts: ["Circle time: favourite fruit", "Phonics: fruit names, first sounds", "Numeracy: sort and count fruit", "Art: vegetable printing", "Practical life: washing fruit", "Story: The Very Hungry Caterpillar"], supplies: "Seasonal fruit for tasting, aprons, printing paint" },
};

export function WeekPrep({ c }: { c: Ctx }) {
  const { d } = c;
  const k = klass(d, c.classIds[0]);
  const [theme, setTheme] = useState(d.week.theme);
  const w = WEEK[theme];
  const send = () => mutate((x) => {
    x.week = { theme, sent: true };
    x.requests.unshift({ id: uid(), kind: "Supply", campusId: k.campusId, from: c.myName, subject: `Supplies for ${theme} week`, text: w.supplies, owner: coordinatorOf(x, k.campusId).name, due: addDays(x.today, 3), status: "Open", replies: [], opened: x.today,
      items: theme === "Transport" ? [{ stockId: `sk-${k.campusId}-0`, qty: 6 }, { stockId: `sk-${k.campusId}-1`, qty: 40 }, { stockId: `sk-${k.campusId}-2`, qty: 13 }] : undefined });
    x.nudges.unshift({ id: uid(), staffId: coordinatorOf(x, k.campusId).id, by: c.myName, text: `Supply request: Supplies for ${theme} week`, at: x.today });
  });
  return (
    <Page title="Next week" sub="Built from the annual curriculum, so the plan and the supply list are ready without rewriting them by hand.">
      <div className="acts">{THEMES.map((t) => <button key={t} className={`b-btn sm ${t === theme ? "ink" : "line"}`} onClick={() => setTheme(t)}>{t}</button>)}</div>
      <div className="grid2">
        <Box title={`Week theme: ${theme}`}>
          <ol className="list">{w.acts.map((a, i) => <li key={a} className="item"><span className="ic"><Clock size={16} /></span><span className="grow"><b>{a}</b><small>{["Monday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][i]}</small></span></li>)}</ol>
        </Box>
        <Box title="Supply request">
          <p className="small">{w.supplies}</p>
          {d.week.sent && d.week.theme === theme ? (
            <div className="callout"><CheckCircle2 size={17} /><span>Sent to the academic coordinator. Track it under Supplies.</span></div>
          ) : (
            <Btn kind="ink" onClick={send}><PackagePlus size={16} /> Send supply request</Btn>
          )}
          <div className="callout warm"><Info size={17} /><span>Teachers used to rewrite this list every week and chase the materials. Now it goes to the academic coordinator, who checks the stock room.</span></div>
        </Box>
      </div>
      <p className="tiny muted">Week starting {nice(addDays(d.today, 7 - new Date(d.today).getDay() + 1))}.</p>
    </Page>
  );
}
