"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Backpack, Layers, Building2, Calculator, ClipboardCheck, GraduationCap, HeartHandshake, Home, School, Sprout } from "lucide-react";
import { Logo } from "@/components/Logo";
import { DEMO, setSession, type Role } from "@/lib/data";

const ROLES: { role: Role; Icon: typeof Home; title: string; who: string; does: string; hot?: boolean }[] = [
  { role: "office", Icon: Building2, title: "Head office", who: "Amna Rehman, network director", does: "Every KPI across three campuses, what is escalated, and the settings.", hot: true },
  { role: "principal", Icon: School, title: "Principal", who: "Kashif Javed, Gulberg Campus", does: "One list of what needs you today: cover, leave, red flags, teachers.", hot: true },
  { role: "section", Icon: Layers, title: "Section head", who: "Samina Malik, Middle section", does: "Children falling behind, learning plans to approve, and how each class is doing.", hot: true },
  { role: "coordinator", Icon: ClipboardCheck, title: "Academic coordinator", who: "Rizwana Kausar, Gulberg Campus", does: "Curriculum and milestones, lesson plans, supplies and the stock room.", hot: true },
  { role: "teacher", Icon: GraduationCap, title: "Class teacher", who: "Sadia Anwar, Class 6-A Maths", does: "Today in four steps, a day plan, lesson plans and observing each child.", hot: true },
  { role: "montessori", Icon: Sprout, title: "Montessori teacher", who: "Hina Aslam, Montessori M1", does: "A flexible day plan, milestone observations and next week's supplies." },
  { role: "parent", Icon: Home, title: "Parent", who: "Fatima Raza, mother of Ayesha and Ibrahim", does: "Today's report in English or Urdu, results, fees and messages.", hot: true },
  { role: "student", Icon: Backpack, title: "Student", who: "Ayesha Raza, Class 6-A", does: "Today's timetable, homework, tests, results and competitions." },
  { role: "accounts", Icon: Calculator, title: "Accounts", who: "Imran Shah, accounts officer", does: "Vouchers, overdue fees, reminders and payments." },
  { role: "inclusion", Icon: HeartHandshake, title: "Inclusion lead", who: "Dr Rabia Naqvi", does: "Restricted support plans and wellbeing concerns." },
];

export default function SignIn() {
  const router = useRouter();
  const go = (role: Role) => { setSession({ role, id: DEMO[role] }); router.push("/app"); };
  return (
    <div className="signin">
      <div className="signin-side">
        <Link href="/" aria-label="EduPulse AI home"><Logo light /></Link>
        <div>
          <span className="eyebrow">Live demo</span>
          <h1>Pick a role. There is no password.</h1>
          <p>Everything you see is made-up demo data, kept in this browser. What a teacher saves shows up for the parent and head office straight away, so try it from both sides.</p>
        </div>
        <ol className="small" style={{ display: "grid", gap: 8, color: "var(--on-ink-2)", position: "relative", zIndex: 1 }}>
          <li><b style={{ color: "var(--white)" }}>1.</b> Class teacher: mark attendance, save a lesson, send daily reports.</li>
          <li><b style={{ color: "var(--white)" }}>2.</b> Class teacher: check the AI&apos;s unsure answers, then release the Maths test.</li>
          <li><b style={{ color: "var(--white)" }}>3.</b> Parent: read today&apos;s report in Urdu, see the topic results, pay a fee.</li>
          <li><b style={{ color: "var(--white)" }}>4.</b> Head office: see it all roll up across three campuses.</li>
        </ol>
        <a href="/atlas" style={{ color: "var(--white)", position: "relative", zIndex: 1, fontWeight: 600 }}>Ecosystem Atlas: how every stakeholder connects &rarr;</a>
      </div>
      <main className="signin-main">
        <h2>Sign in as</h2>
        <div className="roles">
          {ROLES.map(({ role, Icon, title, who, does, hot }) => (
            <button key={role} className={`role ${hot ? "hot" : ""}`} onClick={() => go(role)}>
              <span className="ri"><Icon size={22} /></span>
              <span><b>{title}</b><small>{who}</small><small style={{ marginTop: 4 }}>{does}</small></span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
        <p className="tiny muted">In the real product every user signs in with their own account and sees only what their role allows.</p>
      </main>
    </div>
  );
}
