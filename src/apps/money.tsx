"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, BellRing, CheckCircle2 } from "lucide-react";
import { campus, daysLate, klass, mutate, nice, payVoucher, pct, remind, rs, sendMessage, status, student } from "@/lib/data";
import { Bar, Box, Btn, Fld, Page, Table, Tabs, Tag, Tile, Who } from "./kit";
import type { Ctx } from "./scope";

export function Fees({ c }: { c: Ctx }) {
  const { d } = c;
  const ids = new Set(d.students.filter((s) => c.campusIds.includes(s.campusId)).map((s) => s.id));
  const all = d.vouchers.filter((v) => ids.has(v.studentId));
  const [tab, setTab] = useState("Overdue");
  const [camp, setCamp] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const month = all.filter((v) => v.due.slice(0, 7) === d.today.slice(0, 7));
  const list = all.filter((v) => (tab === "All" || status(v, d.today) === tab) && (!camp || student(d, v.studentId)!.campusId === camp)).sort((a, b) => a.due.localeCompare(b.due));
  const overdue = all.filter((v) => status(v, d.today) === "Overdue");
  const toggle = (id: string) => { const n = new Set(picked); if (n.has(id)) n.delete(id); else n.add(id); setPicked(n); };
  return (
    <Page title="Fees" sub="Vouchers, payments and follow-up. Payments come in by Raast, JazzCash, Easypaisa or bank challan.">
      <div className="tiles">
        <Tile label="Collected this month" value={`${pct(month.reduce((n, v) => n + v.paid, 0), month.reduce((n, v) => n + v.amount, 0))}%`} note={`${rs(month.reduce((n, v) => n + v.paid, 0))} of ${rs(month.reduce((n, v) => n + v.amount, 0))}`} />
        <Tile label="Overdue" value={rs(overdue.reduce((n, v) => n + v.amount - v.paid, 0))} note={`${overdue.length} vouchers past the 5-day grace`} tone="down" />
        <Tile label="Instalments approved" value={all.filter((v) => status(v, d.today) === "Instalment").length} />
        <Tile label="Due, not late yet" value={all.filter((v) => status(v, d.today) === "Due").length} />
      </div>
      {c.campusIds.length > 1 && (
        <Box title="By campus">
          <Table rows={d.campuses} rowKey={(x) => x.id} cols={[
            ["Campus", (x) => <Who name={x.name} sub={x.city} ink />],
            ["This month", (x) => { const m = month.filter((v) => student(d, v.studentId)!.campusId === x.id); const p = pct(m.reduce((n, v) => n + v.paid, 0), m.reduce((n, v) => n + v.amount, 0)); return <span className="acts"><Bar p={p} /> {p}%</span>; }],
            ["Overdue", (x) => { const o = overdue.filter((v) => student(d, v.studentId)!.campusId === x.id); return `${rs(o.reduce((n, v) => n + v.amount, 0))} (${o.length})`; }],
          ]} />
        </Box>
      )}
      <Tabs items={["Overdue", "Due", "Instalment", "Paid", "All"]} value={tab} onChange={(t) => { setTab(t); setPicked(new Set()); }} />
      <Box title={`${list.length} vouchers`} action={<span className="acts">
        {c.campusIds.length > 1 && <select className="inp" style={{ width: 180 }} value={camp} onChange={(e) => setCamp(e.target.value)}><option value="">All campuses</option>{d.campuses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}
        {(tab === "Overdue" || tab === "Due") && <Btn kind="ink" disabled={!picked.size} onClick={() => { remind([...picked]); setPicked(new Set()); }}><BellRing size={15} /> Send reminder ({picked.size})</Btn>}
      </span>}>
        <Table rows={list.slice(0, 150)} rowKey={(v) => v.id} cols={[
          ...((tab === "Overdue" || tab === "Due") ? [["", (v: (typeof list)[number]) => <input type="checkbox" aria-label="Select" checked={picked.has(v.id)} onChange={() => toggle(v.id)} />] as [string, (v: (typeof list)[number]) => React.ReactNode]] : []),
          ["Child", (v) => { const s = student(d, v.studentId)!; return <Who name={s.name} sub={`${klass(d, s.classId).name}, ${campus(d, s.campusId).name}`} />; }],
          ["Month", (v) => v.month],
          ["Amount", (v) => rs(v.amount)],
          ["Due", (v) => status(v, d.today) === "Overdue" ? <span>{nice(v.due)} <span className="tiny" style={{ color: "var(--bad)" }}>{daysLate(v, d.today)} days late</span></span> : nice(v.due)],
          ["Reminders", (v) => v.reminders || ""],
          ["Status", (v) => <Tag t={status(v, d.today)} />],
          ["", (v) => v.paid < v.amount && c.role === "accounts" ? <Btn sm onClick={() => payVoucher(v.id, "Bank challan")}>Record payment</Btn> : v.paidOn ? <span className="tiny muted">{nice(v.paidOn)} · {v.method}</span> : ""],
        ]} />
      </Box>
    </Page>
  );
}

export function Requests({ c }: { c: Ctx }) {
  const { d } = c;
  const list = d.requests.filter((r) => c.campusIds.includes(r.campusId) && (c.role !== "accounts" || /fee|instalment/i.test(r.subject + r.text)) && (c.role !== "montessori" || r.from === c.myName));
  const [open, setOpen] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const r = list.find((x) => x.id === open);
  const update = (patch: Partial<NonNullable<typeof r>>, text?: string) => mutate((x) => {
    const q = x.requests.find((y) => y.id === r!.id)!; Object.assign(q, patch);
    if (text) { q.replies.push({ by: c.myName, text, at: x.today }); if (q.studentId) { const s = x.students.find((s) => s.id === q.studentId)!; x.notices.unshift({ id: Math.random().toString(36).slice(2), parentId: s.parentId, text: `Reply about "${q.subject}": ${text}`, at: x.today, kind: "Request" }); } }
  });
  return (
    <Page title="Requests" sub="Parent requests, complaints and supply requests. Each has an owner, a due date and a status, so nothing depends on memory.">
      {r ? (
        <>
          <button className="b-btn line" style={{ justifySelf: "start" }} onClick={() => setOpen(null)}><ArrowLeft size={16} /> All requests</button>
          <div className="grid2">
            <Box title={r.subject} action={<Tag t={r.status} />}>
              <p>{r.text}</p>
              <div className="kv"><span>From</span><b>{r.from}</b></div>
              <div className="kv"><span>Type</span><b>{r.kind}</b></div>
              <div className="kv"><span>Owner</span><b>{r.owner}</b></div>
              <div className="kv"><span>Due</span><b>{nice(r.due)}{r.due < d.today && r.status !== "Resolved" ? " (past target)" : ""}</b></div>
              {r.studentId && <Link className="b-btn line" href={`/app/students/${r.studentId}`}>Open the child&apos;s record</Link>}
            </Box>
            <Box title="Replies">
              <div className="chat">{r.replies.map((x, i) => <p key={i} className="me">{x.text}<small>{x.by} · {nice(x.at)}</small></p>)}</div>
              {!r.replies.length && <p className="empty">No reply yet.</p>}
              {r.status !== "Resolved" && (
                <>
                  <Fld label="Reply"><textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write to the parent or colleague" /></Fld>
                  <div className="acts">
                    <Btn kind="ink" onClick={() => { if (reply) { update({ status: "In progress" }, reply); setReply(""); } }}>Send reply</Btn>
                    <Btn kind="ok" onClick={() => { update({ status: "Resolved" }, reply || "Resolved. Thank you for letting us know."); setReply(""); }}><CheckCircle2 size={15} /> Resolve</Btn>
                  </div>
                </>
              )}
            </Box>
          </div>
        </>
      ) : (
        <Box>
          <Table rows={list} rowKey={(x) => x.id} cols={[
            ["Request", (x) => <button className="b" style={{ textAlign: "left" }} onClick={() => setOpen(x.id)}>{x.subject}<br /><span className="tiny muted">{x.from}</span></button>],
            ["Type", (x) => <Tag t={x.kind} tone={x.kind === "Complaint" ? "bad" : x.kind === "Supply" ? "plain" : "info"} />],
            ["Campus", (x) => campus(d, x.campusId).name],
            ["Owner", (x) => x.owner],
            ["Due", (x) => x.due < d.today && x.status !== "Resolved" ? <Tag t={`${nice(x.due)} late`} tone="bad" /> : nice(x.due)],
            ["Status", (x) => <Tag t={x.status} />],
          ]} />
        </Box>
      )}
    </Page>
  );
}

export function Messages({ c }: { c: Ctx }) {
  const { d } = c;
  const parent = c.role === "parent";
  const list = d.threads.filter((t) => (parent ? t.parentId === c.s.id : t.staffId === c.s.id));
  const [open, setOpen] = useState(list[0]?.id ?? "");
  const [text, setText] = useState("");
  const t = list.find((x) => x.id === open);
  const kids = parent ? d.students.filter((s) => d.parents.find((p) => p.id === c.s.id)!.childIds.includes(s.id)) : [];
  const startWith = (sid: string) => {
    const s = student(d, sid)!;
    const staffId = klass(d, s.classId).teacherId;
    const ex = list.find((x) => x.studentId === sid && x.staffId === staffId);
    if (ex) return setOpen(ex.id);
    sendMessage(null, "parent", `Hello, this is ${c.myName}, ${s.name.split(" ")[0]}'s parent.`, { parentId: c.s.id, staffId, studentId: sid });
  };
  return (
    <Page title="Messages" sub={parent ? "Talk to your child's teachers. Messages are kept with the school record." : "Parents of your class. Replies are kept with the child's record."}>
      {parent && <div className="acts">{kids.map((s) => <Btn key={s.id} sm onClick={() => startWith(s.id)}>Message {s.name.split(" ")[0]}&apos;s teacher</Btn>)}</div>}
      <div className="grid2">
        <Box title="Conversations">
          <div className="list">
            {list.map((x) => {
              const s = student(d, x.studentId)!;
              const other = parent ? d.staff.find((y) => y.id === x.staffId)!.name : d.parents.find((p) => p.id === x.parentId)!.name;
              const last = x.msgs[x.msgs.length - 1];
              return <button key={x.id} className="item" style={{ borderColor: x.id === open ? "var(--ink)" : undefined }} onClick={() => setOpen(x.id)}><span className="grow"><b>{other}</b><small>About {s.name} · {last?.text.slice(0, 60)}</small></span>{last && last.from !== (parent ? "parent" : "staff") && <Tag t="New" />}</button>;
            })}
            {!list.length && <p className="empty">No conversations yet.</p>}
          </div>
        </Box>
        {t && (
          <Box title={`About ${student(d, t.studentId)!.name}`}>
            <div className="chat">{t.msgs.map((m, i) => <p key={i} className={m.from === (parent ? "parent" : "staff") ? "me" : ""}>{m.text}<small>{nice(m.at)}</small></p>)}</div>
            <form className="acts" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { sendMessage(t.id, parent ? "parent" : "staff", text.trim()); setText(""); } }}>
              <input className="inp" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" aria-label="Message" />
              <Btn kind="ink">Send</Btn>
            </form>
          </Box>
        )}
      </div>
    </Page>
  );
}
