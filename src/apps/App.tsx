"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, BookOpen, Building2, CalendarClock, CalendarDays, ClipboardList, CreditCard, FileScan, HeartHandshake, Home, Inbox, LayoutDashboard, MessageSquare, NotebookPen, Sprout, TrendingUp, Users, UserSquare2 } from "lucide-react";
import { nice, staffOf, useDb, useSession } from "@/lib/data";
import { Denied, Shell, type NavItem } from "./kit";
import { ROLE_LABEL, flagsFor, makeCtx, plansFor, type Ctx } from "./scope";
import { CampusHome, Campuses, NetworkHome, SupportHome, Teachers } from "./office";
import { FlagDetail, Flags } from "./flags";
import { StudentProfile, Students } from "./students";
import { HomeworkPage, TeacherToday } from "./teacher";
import { ExamDetail, Exams } from "./exams";
import { PlanDetail, Plans } from "./plans";
import { Observations, Planner, WeekPrep } from "./montessori";
import { Fees, Messages, Requests } from "./money";
import { Meetings, ParentAttendance, ParentFees, ParentHomework, ParentProgress, ParentRequests, ParentToday } from "./parent";

type Route = { nav?: NavItem; render: (c: Ctx, id?: string) => React.ReactNode };

function routes(c: Ctx, cat?: string): Record<string, Route> {
  const { d } = c;
  const flags = flagsFor(c).filter((f) => f.status !== "Resolved" && f.status !== "Dismissed").length;
  const reviews = d.assessments.filter((a) => c.classIds.includes(a.classId) && a.stage === "review").length;
  const msgs = d.threads.filter((t) => (c.role === "parent" ? t.parentId === c.s.id : t.staffId === c.s.id) && t.msgs[t.msgs.length - 1]?.from === (c.role === "parent" ? "staff" : "parent")).length;
  const reqs = d.requests.filter((r) => c.campusIds.includes(r.campusId) && r.status !== "Resolved").length;
  const R = (href: string, label: string, Icon: NavItem["Icon"], render: Route["render"], count?: number): [string, Route] => [href, { nav: { href: `/app${href ? "/" + href : ""}`, label, Icon, count }, render }];
  const hidden = (render: Route["render"]): Route => ({ render });
  const students = R("students", "Students", Users, (x, id) => (id ? <StudentProfile c={x} id={id} /> : <Students c={x} />));
  const flagR = R("flags", "Early warnings", AlertTriangle, (x, id) => (id ? <FlagDetail c={x} id={id} /> : <Flags c={x} cat={cat} />), flags);
  const exams = R("exams", "Exam intelligence", FileScan, (x, id) => (id ? <ExamDetail c={x} id={id} /> : <Exams c={x} />), reviews);
  const plans = R("plans", "Support plans", HeartHandshake, (x, id) => (id ? <PlanDetail c={x} id={id} /> : <Plans c={x} />), plansFor(c).filter((p) => p.status !== "Closed" && p.review <= d.today).length);
  const fees = R("fees", "Fees", CreditCard, (x) => <Fees c={x} />);
  const requests = R("requests", "Requests", Inbox, (x) => <Requests c={x} />, reqs);
  const messages = R("messages", "Messages", MessageSquare, (x) => <Messages c={x} />, msgs);
  const teachers = R("teachers", "Teachers", UserSquare2, (x) => <Teachers c={x} />);
  const meetings = R("meetings", "Meetings", CalendarClock, (x) => <Meetings c={x} />);
  const list: [string, Route][] = {
    office: [R("", "Network", LayoutDashboard, (x) => <NetworkHome c={x} />), R("campuses", "Campuses", Building2, (x) => <Campuses c={x} />), flagR, exams, students, teachers, fees, plans, requests],
    principal: [R("", "Campus today", LayoutDashboard, (x) => <CampusHome c={x} />), flagR, students, exams, teachers, plans, fees, requests],
    teacher: [R("", "Today", Home, (x) => <TeacherToday c={x} />), students, exams, R("homework", "Homework", NotebookPen, (x) => <HomeworkPage c={x} />), flagR, plans, messages, meetings],
    montessori: [R("", "Today's flow", CalendarDays, (x) => <Planner c={x} />), R("observations", "Observations", Sprout, (x) => <Observations c={x} />), R("week", "Next week", ClipboardList, (x) => <WeekPrep c={x} />), students, requests, messages],
    accounts: [fees, R("flags", "Fee follow-ups", AlertTriangle, (x, id) => (id ? <FlagDetail c={x} id={id} /> : <Flags c={x} />), flags), requests],
    inclusion: [R("", "Support queue", HeartHandshake, (x) => <SupportHome c={x} />), plans, flagR, students],
    parent: [R("", "Today", Home, (x) => <ParentToday c={x} />), R("progress", "Progress", TrendingUp, (x) => <ParentProgress c={x} />), R("attendance", "Attendance", CalendarDays, (x) => <ParentAttendance c={x} />), R("homework", "Homework", BookOpen, (x) => <ParentHomework c={x} />), R("fees", "Fees", CreditCard, (x) => <ParentFees c={x} />), messages, meetings, R("requests", "Requests", Inbox, (x) => <ParentRequests c={x} />)],
  }[c.role];
  const map = Object.fromEntries(list);
  /* Accounts opens on fees */
  if (c.role === "accounts") map[""] = hidden((x) => <Fees c={x} />);
  return map;
}

export function EduApp({ path }: { path: string[] }) {
  const d = useDb();
  const s = useSession();
  const router = useRouter();
  const sp = useSearchParams();
  useEffect(() => { if (s === null) router.replace("/signin"); }, [s, router]);
  if (!d.v || !s) return <p className="loading">Loading the demo…</p>;
  const c = makeCtx(d, s);
  const map = routes(c, sp.get("cat") ?? undefined);
  const [page = "", id] = path;
  const r = map[page];
  const nav = Object.values(map).map((x) => x.nav).filter((n): n is NavItem => !!n);
  const me = s.role === "parent" ? null : staffOf(d, s.id);
  const title = s.role === "parent" ? `Parent of ${c.d.students.filter((x) => c.studentIds.has(x.id)).map((x) => x.name.split(" ")[0]).join(" and ")}` : `${me!.title}${me!.campusId ? `, ${d.campuses.find((x) => x.id === me!.campusId)!.name}` : ""}`;
  return (
    <Shell role={ROLE_LABEL[s.role]} name={c.myName} title={title} day={nice(d.today, { weekday: "long", day: "numeric", month: "long" })} nav={nav}>
      {r ? r.render(c, id) : <Denied />}
    </Shell>
  );
}
