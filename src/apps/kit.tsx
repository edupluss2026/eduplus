"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Bell, ExternalLink, HelpCircle, LogOut, Menu, RefreshCw, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/Logo";
import { resetDemo, setSession } from "@/lib/data";
import { UrduLayer, useUrdu } from "./extras";

export type NavItem = { href: string; label: string; Icon: LucideIcon; count?: number; match?: string[] };

export function Shell({ role, name, title, day, nav, page, bottom, bell = 0, children }: { role: string; name: string; title: string; day: string; nav: NavItem[]; page?: string; bottom?: boolean; bell?: number; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ur, setUr] = useUrdu();
  return (
    <div className="app">
      <UrduLayer on={ur} />
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="side-brand">
          <Link href="/" aria-label="EduPulse AI website"><Logo light /></Link>
          <button className="side-x" aria-label="Close menu" onClick={() => setOpen(false)}><X size={22} /></button>
        </div>
        <div className="side-role"><small>{role}</small><b>{name}</b><span>{title}</span></div>
        <nav aria-label={role}>
          {nav.map(({ href, label, Icon, count, match }) => {
            const on = page !== undefined && match ? match.includes(page) : href === "/app" ? path === "/app" : path.startsWith(href);
            return (
              <Link key={href} href={href} className={on ? "on" : ""} onClick={() => setOpen(false)}>
                <Icon size={18} /> <span>{label}</span>{count ? <em>{count}</em> : null}
              </Link>
            );
          })}
        </nav>
        <div className="side-foot">
          <button onClick={() => { setSession(null); router.push("/signin"); }}><LogOut size={15} /> Switch role</button>
          <button onClick={() => resetDemo()}><RefreshCw size={15} /> Reset demo data</button>
          <Link href="/"><ExternalLink size={15} /> View website</Link>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="menu" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <span className="demo-pill">Demo: all names and numbers are made up</span>
          <span className="acts"><span className="tiny muted hide-s">School day: {day}</span>
            <Link href="/app/guide" className="top-ic" aria-label="How it works" title="How it works"><HelpCircle size={19} /></Link>
            <Link href="/app/inbox" className="top-ic" aria-label="Notifications" title="Notifications"><Bell size={19} />{bell ? <em>{bell}</em> : null}</Link>
            <span className="lang no-ur" role="group" aria-label="Language"><button className={!ur ? "on" : ""} onClick={() => setUr(false)}>English</button><button className={ur ? "on" : ""} onClick={() => setUr(true)}>اردو</button></span>
          </span>
        </header>
        <main className={`body ${bottom ? "has-tabbar" : ""}`} id="main">{children}</main>
      </div>
      {bottom && (
        <nav className="tabbar" aria-label="Main">
          {nav.map(({ href, label, Icon, count, match }) => (
            <Link key={href} href={href} className={page !== undefined && match?.includes(page) ? "on" : ""}><span><Icon size={21} />{count ? <em>{count}</em> : null}</span>{label}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export const Page = ({ title, sub, actions, children }: { title: string; sub?: ReactNode; actions?: ReactNode; children: ReactNode }) => (
  <>
    <div className="pg"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{actions && <div className="pg-a">{actions}</div>}</div>
    {children}
  </>
);
export const Tile = ({ label, value, note, tone, href }: { label: string; value: ReactNode; note?: ReactNode; tone?: "up" | "down"; href?: string }) => {
  const body = <><small>{label}</small><b>{value}</b>{note && <span className={tone ?? ""}>{note}</span>}</>;
  return href ? <Link href={href} className={`tile link ${tone === "down" ? "hot" : ""}`}>{body}</Link> : <div className={`tile ${tone === "down" ? "hot" : ""}`}>{body}</div>;
};
export const Box = ({ title, action, children }: { title?: ReactNode; action?: ReactNode; children: ReactNode }) => (
  <section className="box">{(title || action) && <div className="box-h"><h2>{title}</h2>{action}</div>}{children}</section>
);
const TONES: Record<string, string> = {
  Paid: "ok", Resolved: "ok", Released: "ok", Achieved: "ok", Strong: "ok", Present: "ok", Done: "ok", Active: "info", Held: "ok", Taught: "ok", Closed: "plain",
  Due: "warn", "In review": "warn", "In progress": "warn", Emerging: "warn", "On track": "info", Late: "warn", "Review due": "warn", Instalment: "info", "Action planned": "info", Booked: "info", Planned: "plain", Open: "warn",
  Overdue: "bad", New: "bad", "Needs practice": "bad", Absent: "bad", Missing: "bad", "Not yet": "bad", Referred: "info", Dismissed: "plain", "Not assessed": "plain",
  Academic: "info", Attendance: "warn", Fees: "warn", Homework: "plain", Wellbeing: "bad", "Parent service": "info", "Teacher operations": "plain", "School operations": "warn", Admissions: "info", Restricted: "bad", Escalated: "bad",
};
export const Tag = ({ t, tone }: { t: string; tone?: string }) => <span className={`tag ${tone ?? TONES[t] ?? "plain"}`}>{t}</span>;
export function Table<T>({ rows, cols, rowKey, href, empty = "Nothing here." }: { rows: T[]; cols: [string, (r: T) => ReactNode][]; rowKey: (r: T) => string; href?: (r: T) => string; empty?: string }) {
  const router = useRouter();
  if (!rows.length) return <p className="empty">{empty}</p>;
  return (
    <div className="tbl">
      <table>
        <thead><tr>{cols.map(([h]) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={rowKey(r)} className={href ? "go" : ""} onClick={href ? () => router.push(href(r)) : undefined}>{cols.map(([h, c]) => <td key={h}>{c(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export const Tabs = ({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="tabs" role="tablist">{items.map((i) => <button key={i} role="tab" aria-selected={value === i} className={value === i ? "on" : ""} onClick={() => onChange(i)}>{i}</button>)}</div>
);
export const Btn = ({ kind = "line", sm, children, ...p }: { kind?: "line" | "ink" | "pulse" | "ok"; sm?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => <button className={`b-btn ${kind} ${sm ? "sm" : ""}`} {...p}>{children}</button>;
export const LinkBtn = ({ href, kind = "line", children }: { href: string; kind?: string; children: ReactNode }) => <Link className={`b-btn ${kind}`} href={href}>{children}</Link>;
export const Fld = ({ label, children }: { label: string; children: ReactNode }) => <label className="fld"><span>{label}</span>{children}</label>;
export const Bar = ({ p, tone }: { p: number; tone?: string }) => <span className={`bar ${tone ?? (p >= 75 ? "ok" : p >= 55 ? "warn" : "bad")}`}><i style={{ width: `${Math.max(2, Math.min(100, p))}%` }} /></span>;
export const initials = (n: string) => n.replace(/^Dr /, "").split(" ").map((x) => x[0]).slice(0, 2).join("");
export const Who = ({ name, sub, ink }: { name: string; sub?: ReactNode; ink?: boolean }) => (
  <span className="who-cell"><span className={`av ${ink ? "ink" : ""}`}>{initials(name)}</span><span><b>{name}</b>{sub && <small>{sub}</small>}</span></span>
);
export const Denied = () => <Page title="Not available"><Box><p className="muted">This role cannot open this screen. Use the menu, or switch role.</p></Box></Page>;
