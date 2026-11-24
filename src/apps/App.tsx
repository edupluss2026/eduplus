"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle, BookOpen, CalendarDays, ClipboardList, CreditCard, FileBarChart2, GraduationCap, HeartHandshake, Home, Inbox, LayoutDashboard, MessageCircle,
  NotebookPen, Package, School, Settings2, Sprout, User, UserSquare2, Users, Handshake,
} from "lucide-react";
import { behindList, inboxFor, nice, openFlags, staffOf, todaySlots, useDb, useSession } from "@/lib/data";
import { Denied, Shell, type NavItem } from "./kit";
import { ROLE_LABEL, flagsFor, makeCtx, type Ctx } from "./scope";
import { Campuses, SupportHome } from "./office";
import { FlagDetail, Flags } from "./flags";
import { StudentProfile, Students } from "./students";
import { HomeworkPage, TeacherToday } from "./teacher";
import { ExamDetail, Exams } from "./exams";
import { PlanDetail, Plans } from "./plans";
import { Observations, Planner, WeekPrep } from "./montessori";
import { Fees, Messages, Requests } from "./money";
import { Meetings, ParentAttendance, ParentFees, ParentHomework, ParentProgress, ParentRequests, ParentToday } from "./parent";
import { Admissions, KpiBoard, ParentServices, PendingTasks } from "./manage";
import { Competitions, MyTimetable, ParentActivities, Performance, Scorecard, TimetablePage } from "./more";
import { ReportView, Reports } from "./reports";
import { AuditPage, BehaviourPage, StudentToday, WhatsAppPage } from "./extras";
import { Ask, BehindDetail, CoverBoard, FallingBehind, Guide, HomeworkBoard, InboxPage, ParentQueries, QueryDesk, SectionToday, SentPage } from "./growth";
import { AcademicToday, CurriculumPage, DayPlan, LessonPlans, ObservePage, PurchasesPage, StockPage, SuppliesPage } from "./develop";
import { Certificate, ClassActivities, FeedbackPage, LeaderToday, MyClasses, OfficeOverview, ParentLogPage, Records, SettingsPage } from "./today";

type Render = (c: Ctx, id?: string) => React.ReactNode;
/** A menu item groups related screens as tabs, so each role sees four to seven items instead of sixteen. */
type Group = { label: string; Icon: NavItem["Icon"]; tabs: [string, string][]; count?: number };

const PAGES: Record<string, Render> = {
  flags: (x, id) => (id ? <FlagDetail c={x} id={id} /> : <Flags c={x} />),
  students: (x, id) => (id ? <StudentProfile c={x} id={id} /> : <Students c={x} />),
  exams: (x, id) => (id ? <ExamDetail c={x} id={id} /> : <Exams c={x} />),
  plans: (x, id) => (id ? <PlanDetail c={x} id={id} /> : <Plans c={x} />),
  fees: (x) => <Fees c={x} />,
  requests: (x) => (x.role === "montessori" ? <Requests c={x} /> : <QueryDesk c={x} />),
  behind: (x, id) => (id ? <BehindDetail c={x} id={id} /> : <FallingBehind c={x} />),
  cover: (x) => <CoverBoard c={x} />,
  "homework-board": (x) => <HomeworkBoard c={x} />,
  sent: (x) => <SentPage c={x} />,
  messages: (x) => <Messages c={x} />,
  meetings: (x) => <Meetings c={x} />,
  campuses: (x) => <Campuses c={x} />,
  kpi: (x) => <KpiBoard c={x} />,
  admissions: (x) => <Admissions c={x} />,
  pending: (x) => <PendingTasks c={x} />,
  "parent-services": (x) => <ParentServices c={x} />,
  "parent-log": (x) => <ParentLogPage c={x} />,
  records: (x) => <Records c={x} />,
  performance: (x, id) => (x.role === "teacher" || x.role === "montessori" ? <Scorecard c={x} /> : id ? <Scorecard c={x} id={id} /> : <Performance c={x} />),
  reports: (x, id) => (id ? <ReportView c={x} id={id} /> : <Reports c={x} />),
  competitions: (x) => <Competitions c={x} />,
  settings: (x) => <SettingsPage c={x} />,
  audit: (x) => <AuditPage c={x} />,
  whatsapp: (x) => <WhatsAppPage c={x} />,
  behaviour: (x) => <BehaviourPage c={x} />,
  homework: (x) => <HomeworkPage c={x} />,
  "class-activities": (x) => <ClassActivities c={x} />,
  "my-classes": (x) => <MyClasses c={x} />,
  progress: (x) => <ParentProgress c={x} />,
  attendance: (x) => <ParentAttendance c={x} />,
  activities: (x) => <ParentActivities c={x} />,
  feedback: (x) => <FeedbackPage c={x} />,
  certificate: (x, id) => <Certificate c={x} id={id ?? ""} />,
  observations: (x) => <Observations c={x} />,
  week: (x) => <WeekPrep c={x} />,
  curriculum: (x) => <CurriculumPage c={x} />,
  observe: (x) => <ObservePage c={x} />,
  "day-plan": (x) => <DayPlan c={x} />,
  "lesson-plans": (x, id) => <LessonPlans c={x} id={id} />,
  supplies: (x) => <SuppliesPage c={x} />,
  stock: (x) => <StockPage c={x} />,
  purchases: (x) => <PurchasesPage c={x} />,
  "school-day": (x) => <LeaderToday c={x} />,
};

function groups(c: Ctx): { home: Render; list: Group[] } {
  const { d } = c;
  const open = flagsFor(c).filter((f) => f.status !== "Resolved" && f.status !== "Dismissed").length;
  const unread = d.threads.filter((t) => (c.role === "parent" ? t.parentId === c.s.id : t.staffId === c.s.id) && t.msgs[t.msgs.length - 1]?.from === (c.role === "parent" ? "staff" : "parent")).length;
  const gaps = c.campusIds.length === 1 ? todaySlots(d, c.campusIds[0]).filter((s) => s.away && !s.cover).length : 0;
  const mine = openFlags(d).filter((f) => c.campusIds.includes(f.campusId) && f.owner === c.myName).length;
  switch (c.role) {
    case "office": return { home: (x) => <OfficeOverview c={x} />, list: [
      { label: "Overview", Icon: LayoutDashboard, tabs: [["", "Overview"], ["kpi", "Branch comparison"]], count: openFlags(d).filter((f) => f.escalated).length },
      { label: "School", Icon: School, tabs: [["admissions", "Admissions"], ["fees", "Fees"], ["campuses", "Results"]] },
      { label: "Teachers", Icon: UserSquare2, tabs: [["performance", "Performance"], ["pending", "Pending tasks"], ["homework-board", "Homework"], ["cover", "Cover board"], ["records", "Records"]] },
      { label: "Students", Icon: Users, tabs: [["flags", "Red flags"], ["behind", "Falling behind"], ["students", "Students"], ["curriculum", "Curriculum"], ["behaviour", "Behaviour"], ["exams", "Exams"], ["plans", "Support plans"]] },
      { label: "Parents", Icon: Handshake, tabs: [["parent-services", "Overview"], ["requests", "Queries"], ["parent-log", "Meetings and visits"]] },
      { label: "Reports", Icon: FileBarChart2, tabs: [["reports", "Reports"]] },
      { label: "Settings", Icon: Settings2, tabs: [["settings", "KPIs and alerts"], ["whatsapp", "WhatsApp"], ["sent", "Who was told"], ["audit", "Audit trail"]] },
    ] };
    case "principal": return { home: (x) => <LeaderToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Today"], ["cover", "Cover board"]], count: mine + gaps },
      { label: "Teachers", Icon: UserSquare2, tabs: [["pending", "Pending tasks"], ["homework-board", "Homework"], ["lesson-plans", "Lesson plans"], ["timetable", "Timetable"], ["performance", "Performance"], ["records", "Records"]] },
      { label: "Students", Icon: Users, tabs: [["flags", "Red flags"], ["behind", "Falling behind"], ["students", "Students"], ["curriculum", "Curriculum"], ["behaviour", "Behaviour"], ["exams", "Exams"], ["plans", "Support plans"]], count: open },
      { label: "Parents", Icon: Handshake, tabs: [["parent-services", "Overview"], ["requests", "Queries"], ["parent-log", "Meetings and visits"]] },
      { label: "School", Icon: School, tabs: [["kpi", "KPIs"], ["admissions", "Admissions"], ["fees", "Fees"], ["purchases", "Purchases"], ["stock", "Stock"], ["reports", "Reports"], ["competitions", "Competitions"], ["sent", "Who was told"], ["audit", "Audit trail"]], count: d.purchases.filter((p) => c.campusIds.includes(p.campusId) && p.status === "Waiting").length },
    ] };
    case "section": return { home: (x) => <SectionToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Today"]] },
      { label: "Students", Icon: Users, tabs: [["behind", "Falling behind"], ["plans", "Learning plans"], ["students", "Students"], ["curriculum", "Curriculum"], ["flags", "Red flags"], ["behaviour", "Behaviour"]], count: behindList(d, c.studentIds).filter((b) => b.level === "Falling behind").length },
      { label: "Teachers", Icon: UserSquare2, tabs: [["lesson-plans", "Lesson plans"], ["homework-board", "Homework"], ["pending", "Pending tasks"], ["records", "Records"]], count: d.lessonPlans.filter((p) => p.status === "Submitted" && c.classIds.includes(p.classId)).length },
      { label: "Parents", Icon: Handshake, tabs: [["requests", "Queries"]] },
    ] };
    case "coordinator": return { home: (x) => <AcademicToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Academic"], ["school-day", "School day"]], count: mine },
      { label: "Curriculum", Icon: NotebookPen, tabs: [["curriculum", "Milestones"], ["lesson-plans", "Lesson plans"]] },
      { label: "Supplies", Icon: Package, tabs: [["supplies", "Requests"], ["stock", "Stock"], ["purchases", "Purchases"]], count: d.requests.filter((r) => r.kind === "Supply" && c.campusIds.includes(r.campusId) && r.status === "Open").length },
      { label: "Teachers", Icon: UserSquare2, tabs: [["pending", "Pending tasks"], ["homework-board", "Homework"], ["cover", "Cover board"], ["records", "Records"], ["timetable", "Timetable"]] },
      { label: "Students", Icon: Users, tabs: [["flags", "Red flags"], ["behind", "Falling behind"], ["students", "Students"], ["behaviour", "Behaviour"], ["exams", "Exams"]], count: open },
    ] };
    case "teacher": return { home: (x) => <TeacherToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Today"]] },
      { label: "Planning", Icon: NotebookPen, tabs: [["day-plan", "Day plan"], ["lesson-plans", "Lesson plans"], ["curriculum", "Curriculum"], ["supplies", "Supplies"]] },
      { label: "My class", Icon: GraduationCap, tabs: [["students", "Children"], ["observe", "Observe"], ["behind", "Falling behind"], ["homework", "Homework"], ["exams", "Tests"], ["behaviour", "Behaviour"], ["flags", "Red flags"], ["plans", "Support"], ["class-activities", "Activities"]], count: open },
      { label: "Parents", Icon: MessageCircle, tabs: [["messages", "Messages"], ["requests", "Queries"], ["meetings", "Meetings"], ["parent-log", "Meeting log"]], count: unread + d.requests.filter((r) => r.owner === c.myName && r.status !== "Resolved").length },
      { label: "Me", Icon: User, tabs: [["timetable", "Timetable and leave"], ["my-classes", "Extra classes"], ["performance", "My performance"], ["competitions", "Competitions"]] },
    ] };
    case "montessori": return { home: (x) => <Planner c={x} />, list: [
      { label: "Today's flow", Icon: CalendarDays, tabs: [["", "Today"]] },
      { label: "Children", Icon: Sprout, tabs: [["observations", "Observations"], ["students", "Children"]] },
      { label: "Next week", Icon: ClipboardList, tabs: [["week", "Next week"], ["supplies", "Supplies"]] },
      { label: "Parents", Icon: MessageCircle, tabs: [["messages", "Messages"], ["requests", "Requests"]], count: unread },
    ] };
    case "accounts": return { home: (x) => <Fees c={x} />, list: [
      { label: "Fees", Icon: CreditCard, tabs: [["", "Fees"]] },
      { label: "Follow-ups", Icon: AlertTriangle, tabs: [["flags", "Fee follow-ups"]], count: open },
      { label: "Requests", Icon: Inbox, tabs: [["requests", "Requests"]] },
    ] };
    case "inclusion": return { home: (x) => <SupportHome c={x} />, list: [
      { label: "Support queue", Icon: HeartHandshake, tabs: [["", "Queue"]] },
      { label: "Plans", Icon: BookOpen, tabs: [["plans", "Support plans"]] },
      { label: "Children", Icon: Users, tabs: [["flags", "Concerns"], ["students", "Children"]], count: open },
    ] };
    case "student": return { home: (x) => <StudentToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Today"]] },
      { label: "Learning", Icon: BookOpen, tabs: [["progress", "Results"], ["homework", "Homework"], ["activities", "Activities"], ["competitions", "Competitions"]] },
      { label: "Feedback", Icon: MessageCircle, tabs: [["feedback", "Feedback"]] },
    ] };
    case "parent": return { home: (x) => <ParentToday c={x} />, list: [
      { label: "Aaj", Icon: Home, tabs: [["", "Today"]] },
      { label: "Learning", Icon: BookOpen, tabs: [["progress", "Progress"], ["homework", "Homework"], ["attendance", "Attendance"], ["activities", "Activities"], ["competitions", "Competitions"]] },
      { label: "Fees", Icon: CreditCard, tabs: [["fees", "Fees"]] },
      { label: "Talk", Icon: MessageCircle, tabs: [["messages", "Messages"], ["meetings", "Meetings"], ["requests", "Requests"], ["feedback", "Feedback"]], count: unread },
    ] };
  }
}

const PARENT_PAGES: Record<string, Render> = { fees: (x) => <ParentFees c={x} />, requests: (x) => <ParentQueries c={x} />, homework: (x) => <ParentHomework c={x} /> };

export function EduApp({ path }: { path: string[] }) {
  const d = useDb();
  const s = useSession();
  const router = useRouter();
  const sp = useSearchParams();
  useEffect(() => { if (s === null) router.replace("/signin"); }, [s, router]);
  if (!d.v || !s) return <p className="loading">Loading the demo…</p>;
  const c = makeCtx(d, s);
  const { home, list } = groups(c);
  const [raw = "", id] = path;
  /* Old links to the teacher list open the teacher performance tab */
  const page = raw === "teachers" ? "performance" : raw;
  const group = list.find((g) => g.tabs.some(([k]) => k === page)) ?? (page === "certificate" ? list.find((g) => g.tabs.some(([k]) => k === "activities")) : undefined);
  const render: Render | undefined = page === "" ? home
    : page === "guide" ? () => <Guide />
    : page === "inbox" ? (x) => <InboxPage c={x} />
    : !group ? undefined
    : page === "timetable" ? (x) => (x.role === "teacher" || x.role === "montessori" ? <MyTimetable c={x} /> : <TimetablePage c={x} />)
    : page === "flags" && sp.get("cat") ? (x, i) => (i ? <FlagDetail c={x} id={i} /> : <Flags c={x} cat={sp.get("cat") ?? undefined} />)
    : ((c.role === "parent" || c.role === "student") && PARENT_PAGES[page]) || PAGES[page];
  const nav: NavItem[] = list.map((g) => ({ href: `/app${g.tabs[0][0] ? "/" + g.tabs[0][0] : ""}`, label: g.label, Icon: g.Icon, count: g.count, match: g.tabs.map(([k]) => k) }));
  const me = s.role === "parent" || s.role === "student" ? null : staffOf(d, s.id);
  const title = s.role === "student" ? `${d.classes.find((k) => c.classIds[0] === k.id)!.name}, ${d.campuses.find((x) => x.id === c.campusIds[0])!.name}` : s.role === "parent" ? `Parent of ${c.d.students.filter((x) => c.studentIds.has(x.id)).map((x) => x.name.split(" ")[0]).join(" and ")}` : `${me!.title}${me!.campusId ? `, ${d.campuses.find((x) => x.id === me!.campusId)!.name}` : ""}`;
  return (
    <Shell role={ROLE_LABEL[s.role]} name={c.myName} title={title} day={nice(d.today, { weekday: "long", day: "numeric", month: "long" })} nav={nav} page={page} bottom={s.role === "parent" || s.role === "teacher" || s.role === "student"} bell={inboxFor(d, s.role, s.id).filter((n) => n.at === d.today).length}>
      {group && group.tabs.length > 1 && (
        <nav className="subtabs" aria-label={group.label}>
          {group.tabs.map(([k, l]) => <Link key={k} href={`/app${k ? "/" + k : ""}`} className={k === page ? "on" : ""} aria-current={k === page ? "page" : undefined}>{l}</Link>)}
        </nav>
      )}
      {render ? render(c, id) : <Denied />}
      <Ask c={c} />
    </Shell>
  );
}
