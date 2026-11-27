import Link from "next/link";
import {
  AlertTriangle, ArrowRight, BellRing, BookOpenCheck, Bus, CalendarCheck, Check, ClipboardCheck, ClipboardList, CreditCard, Database, Eye, FileScan,
  Globe2, GraduationCap, HeartHandshake, Languages, LayoutDashboard, Lock, MessageSquare, Microscope, NotebookPen, Repeat, ScanLine, School, ScrollText, Search,
  ShieldCheck, Sparkles, Sprout, Target, TrendingUp, UserCheck, Users, Wallet, Wifi,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { CountUp } from "@/components/Motion";

const LOOP = [
  [Search, "Observe", "Attendance, lesson evidence and short classroom notes, captured in a minute."],
  [Eye, "Identify", "A pattern that may need a look, shown with its evidence and reason."],
  [Target, "Plan", "A support plan with a baseline, a target and one named owner."],
  [HeartHandshake, "Support", "Classroom strategies, plus a small activity for home."],
  [TrendingUp, "Measure", "New evidence compared with the baseline and the target."],
  [Repeat, "Review", "Continue, adapt, close, or refer for specialist advice."],
] as const;

const TICKER_A = [
  [ClipboardCheck, "Attendance in one tap"], [FileScan, "AI-marked paper exams"], [Wallet, "Raast, JazzCash, Easypaisa"], [Languages, "English and Urdu"],
  [HeartHandshake, "Learning support plans"], [BellRing, "Early warnings with an owner"], [Sprout, "Montessori milestones"], [MessageSquare, "Parent messages"],
] as const;
const TICKER_B = [
  [School, "Head office"], [LayoutDashboard, "Principals"], [GraduationCap, "Teachers"], [Users, "Parents"], [CreditCard, "Accounts"],
  [ShieldCheck, "Inclusion leads"], [Globe2, "Multi-campus networks"], [Lock, "Role-based access"],
] as const;

const MODULES = [
  [Users, "Student record", "One record every module writes to, from admission to report card."],
  [ClipboardCheck, "Attendance", "By class and day, with parents told at once and patterns flagged."],
  [NotebookPen, "Lessons and homework", "What was taught, who met the objective, what is due."],
  [ScanLine, "Exam intelligence", "Scan, AI marks, teacher reviews, parents get a plan."],
  [HeartHandshake, "Support plans", "Baseline, target, strategies, owner and review date."],
  [Sprout, "Montessori planner", "A flexible day, milestone observations and supply requests."],
  [Wallet, "Fees", "Vouchers, instalments, reminders and reconciliation."],
  [CalendarCheck, "Parent services", "Requests, complaints and meetings with an owner and a deadline."],
  [Bus, "Operations", "Admissions, timetables and transport, phase by phase."],
] as const;

function Ticker({ items, dark, reverse }: { items: readonly (readonly [typeof Users, string])[]; dark?: boolean; reverse?: boolean }) {
  const row = items.map(([I, t]) => <span key={t}><I size={18} /> {t}</span>);
  return (
    <div className={`ticker ${dark ? "dark" : ""} ${reverse ? "rev" : ""}`} aria-label={items.map(([, t]) => t).join(", ")}>
      <div className="ticker-t" aria-hidden><div>{row}</div><div>{row}</div></div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="site-h">
        <div className="wrap">
          <Link href="/" aria-label="EduPulse AI home"><Logo /></Link>
          <nav aria-label="Main">
            <a href="#platform">Platform</a>
            <a href="#modules">Modules</a>
            <a href="#exams">Exam intelligence</a>
            <a href="#support">Learning support</a>
            <a href="#trust">Trust</a>
            <a href="/atlas">Ecosystem atlas</a>
          </nav>
          <Link className="btn btn-ink" href="/signin">Try the live demo</Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <svg className="hero-pulse" viewBox="0 0 1600 220" preserveAspectRatio="none" aria-hidden>
            <path d="M0 140 H420 L470 140 L500 70 L545 190 L590 40 L630 140 H900 L940 140 L965 100 L995 165 L1025 140 H1600" />
          </svg>
          <div className="wrap">
            <div>
              <span className="eyebrow up u1"><Sparkles size={14} /> School platform for Pakistan</span>
              <h1 className="up u2" style={{ marginTop: 18 }}>Every child.<br />Every day.<br /><em>Every opportunity.</em></h1>
              <p className="lede up u3">One platform for head office, teachers and parents. It runs attendance, fees and exams, and it notices early when a child needs help, then makes sure someone acts on it.</p>
              <div className="hero-cta up u4">
                <Link className="btn btn-pulse" href="/signin">Try the live demo <ArrowRight size={18} /></Link>
                <a className="btn btn-line" href="#platform">See how it works</a>
              </div>
              <div className="hero-proof up u5">
                <span><Languages size={16} /> English and Urdu</span>
                <span><Wallet size={16} /> Raast, JazzCash, Easypaisa</span>
                <span><UserCheck size={16} /> Teachers approve every AI mark</span>
              </div>
            </div>
            <div className="stage" aria-hidden>
              <div className="st-office">
                <div className="mini-h"><span><LayoutDashboard size={13} style={{ display: "inline", verticalAlign: -2 }} /> Head office · 3 campuses</span><span className="live"><i /> Live</span></div>
                <div className="mini-tiles">
                  <div><small>Attendance</small><b>94%</b><i>+1.2%</i></div>
                  <div><small>Fees collected</small><b>81%</b><i className="bad">Rs 1.6m overdue</i></div>
                  <div><small>Lesson records</small><b>92%</b><i>on time</i></div>
                </div>
                <div className="mini-bars">
                  <div><small>Gulberg</small><span><i style={{ width: "68%" }} /></span><small>68%</small></div>
                  <div><small>DHA</small><span><i style={{ width: "61%" }} /></span><small>61%</small></div>
                  <div><small>F-8</small><span><i style={{ width: "72%" }} /></span><small>72%</small></div>
                </div>
              </div>
              <div className="st-parent">
                <div className="rep-top"><span className="av">AR</span><span><b>Ayesha · Class 6-A</b><small>Today&apos;s report</small></span></div>
                <div className="rep-rows">
                  <div><span>Attendance</span><b>Present</b></div>
                  <div><span>Objectives met</span><b>85%</b></div>
                  <div><span>Tasks</span><b>2 of 3</b></div>
                </div>
                <div className="rep-home"><b>At home:</b> read a short story for 10 minutes.<p className="ur">آج دس منٹ مل کر ایک چھوٹی کہانی پڑھیں</p></div>
              </div>
              <div className="st-flag">
                <span className="ico"><AlertTriangle size={17} /></span>
                <span><b>Hamza absent 3 days in a row</b><small>Owner: class teacher · due tomorrow · parent notified</small></span>
              </div>
              <div className="st-chip c1"><FileScan size={16} /> 72 answers marked by AI</div>
              <div className="st-chip c2"><Wallet size={16} /> Fee paid by Raast</div>
            </div>
          </div>
        </section>

        <Ticker items={TICKER_A} />

        <section className="stats-band">
          <div className="wrap">
            <div><CountUp to={48} suffix=" hrs" /><span>target from scanned paper to parent result</span></div>
            <div><CountUp to={1} suffix=" min" /><span>for a teacher to record a lesson: change only the exceptions</span></div>
            <div><CountUp to={7} /><span>roles, each seeing only what they need</span></div>
            <div><CountUp to={0} /><span>rankings of children. Growth is measured against their own past</span></div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">The problem</span>
              <h2>A child&apos;s story is scattered across ten places.</h2>
              <p>Most school software records what already happened. Nobody sees the pattern until the report card.</p>
            </div>
            <div className="problem">
              <div className="rv lift"><span className="icon-tile"><ScrollText size={24} /></span><h3>Records live apart</h3><p>Attendance in one register, marks on paper, fees in another system, notes in a teacher&apos;s memory.</p></div>
              <div className="rv lift" style={{ "--d": 1 } as React.CSSProperties}><span className="icon-tile"><Eye size={24} /></span><h3>Head office sees late</h3><p>Network leaders get spreadsheets weeks later, one campus at a time, after the moment to act has passed.</p></div>
              <div className="rv lift" style={{ "--d": 2 } as React.CSSProperties}><span className="icon-tile"><MessageSquare size={24} /></span><h3>Parents hear in fragments</h3><p>WhatsApp groups, a paper diary and a report card twice a year. Little they can actually do at home.</p></div>
            </div>
            <div className="scatter rv">{["Attendance register", "Fee ledger", "Exam papers", "WhatsApp groups", "Lesson diary", "Nurse register", "Complaint book", "Excel sheets", "Report cards", "Memory"].map((x, i) => <span key={x} style={{ "--i": i } as React.CSSProperties}>{x}</span>)}</div>
          </div>
        </section>

        <section className="sec dark" id="platform">
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">How it works</span>
              <h2>A loop, not a pile of screens.</h2>
              <p>Every module feeds one student record. The platform runs a simple cycle so concerns turn into action, and action is checked.</p>
            </div>
            <div className="loop">{LOOP.map(([I, t, p], i) => <div key={t} className="rv lift" style={{ "--d": i } as React.CSSProperties}><span className="loop-i"><I size={22} /></span><h3>{t}</h3><p>{p}</p></div>)}</div>
          </div>
        </section>

        <Ticker items={TICKER_B} dark reverse />

        <section className="sec" id="modules">
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">Modules</span>
              <h2>Everything a school runs on, in one place.</h2>
              <p>Start with the core in one term, then switch on more as each campus is ready.</p>
            </div>
            <div className="modules">{MODULES.map(([I, t, p], i) => <div key={t} className="rv lift" style={{ "--d": i % 3 } as React.CSSProperties}><span className="icon-tile"><I size={22} /></span><h3>{t}</h3><p>{p}</p><ArrowRight className="mod-go" size={18} /></div>)}</div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">For everyone at school</span>
              <h2>Each person sees what they need, and only that.</h2>
            </div>
            <div className="who">
              {([
                [School, "Head office and principals", "One view of every campus", ["Seven numbers that matter, on the first screen", "Fees: vouchers, overdue, reminders, reconciliation", "Every red flag has an owner and a due date", "Compare campuses by subject and topic", "Teacher workload and pending records"]],
                [GraduationCap, "Teachers", "Less paperwork, more teaching", ["Attendance in one tap per class", "Lesson record in a minute: change only the exceptions", "AI marks papers; you check only the unsure answers", "Support plans with a baseline and a review date", "Parent messages in one place"]],
                [Users, "Parents", "A plan, not just a percentage", ["A short daily report, in English or Urdu", "Results by topic with what to practise this week", "Pay fees by Raast, JazzCash or Easypaisa", "Message teachers and book meetings", "Raise a request and see who owns it"]],
              ] as const).map(([I, tag, h, list], i) => (
                <div key={tag} className="card rv lift" style={{ "--d": i } as React.CSSProperties}>
                  <span className="icon-tile big"><I size={26} /></span>
                  <span className="tagline">{tag}</span>
                  <h3>{h}</h3>
                  <ul>{list.map((x) => <li key={x}><Check size={16} />{x}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" id="exams" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">Exam intelligence</span>
              <h2>From scanned paper to parent insight.</h2>
              <p>Built for matric and Cambridge-style papers in English and Urdu.</p>
            </div>
            <div className="steps4">
              {([[ScanLine, "Scan", "Campuses scan answer sheets on a phone or an office scanner."], [Sparkles, "Grade", "The AI marks handwritten answers against your own mark scheme."], [UserCheck, "Review", "Teachers check only the answers the AI is unsure about, then sign off."], [Users, "Share", "Each parent gets the topics to fix and what to practise."]] as const).map(([I, t, p], i) => (
                <div key={t} className="rv lift" style={{ "--d": i } as React.CSSProperties}><div className="step-top"><b>0{i + 1}</b><span className="icon-tile"><I size={22} /></span></div><h3>{t}</h3><p>{p}</p></div>
              ))}
            </div>
            <p className="note rv"><b>Target:</b> results to parents within 48 hours of scanning. Head office sees question-level results across every campus, and where the same answer earned different marks.</p>
          </div>
        </section>

        <section className="sec" id="support" style={{ paddingTop: 0 }}>
          <div className="wrap split">
            <div className="rv">
              <span className="eyebrow">Learning support</span>
              <h2 style={{ fontSize: "clamp(30px, 4vw, 48px)", marginTop: 14 }}>Know what a child understood, not only what they scored.</h2>
              <p className="muted" style={{ marginTop: 14, fontSize: 17 }}>When a pattern appears, the teacher builds a short support plan. The platform keeps the baseline, what was tried and whether it worked.</p>
              <ul className="ticks">
                <li><Check size={18} />Respectful language. No child is labelled a slow learner.</li>
                <li><Check size={18} />Inclusion tools for different needs, with no diagnosis by the app.</li>
                <li><Check size={18} />Sensitive records kept apart, shared with consent.</li>
              </ul>
            </div>
            <div className="ilsp rv" style={{ "--d": 1 } as React.CSSProperties}>
              <div className="mini-h" style={{ marginBottom: 4 }}><span><Microscope size={13} style={{ display: "inline", verticalAlign: -2 }} /> Support plan · Maths</span><span style={{ color: "var(--ok)" }}>Active</span></div>
              {[["Learning gap", "Recalling multiplication facts"], ["Baseline", "2 of 10 facts"], ["Target", "8 of 10, and explain equal groups"], ["Strategies", "Arrays, counters, flashcards"], ["Schedule", "10 minutes on school days"], ["Owner", "Class teacher, with practice at home"]].map(([k, v]) => <div className="row" key={k}><span>{k}</span><b style={{ fontWeight: 600 }}>{v}</b></div>)}
              <div className="progress-line"><span>Progress</span><div><i style={{ width: "20%" }} /><i style={{ width: "40%" }} /><i style={{ width: "60%" }} /></div><b>2 → 4 → 6 of 10</b></div>
            </div>
          </div>
        </section>

        <section className="sec dark" id="trust">
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">Trust</span>
              <h2>Your students&apos; data stays yours.</h2>
              <p>Built around children, so the rules are strict.</p>
            </div>
            <div className="trust">
              {([[Lock, "Strict access", "Parents see only their child. Teachers see only their classes. Sensitive records need extra rights, and every view is logged."], [UserCheck, "People decide", "A flag is a prompt for review, never a verdict. AI never decides discipline, promotion or diagnosis."], [Database, "Hosted in Pakistan", "With an on-premise option. Export or delete your data at any time. Never sold or shared."], [Wifi, "Works on a weak line", "Light pages, and safe handling when the connection drops for a while."]] as const).map(([I, t, p], i) => (
                <div key={t} className="rv lift" style={{ "--d": i } as React.CSSProperties}><span className="icon-tile dark"><I size={22} /></span><h3>{t}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" id="rollout">
          <div className="wrap">
            <div className="sec-h rv">
              <span className="eyebrow">Rollout</span>
              <h2>Start small, prove it, then grow.</h2>
              <p>Success measures are agreed before we start: days from exam to parent, teacher hours on marking, fees paid on time.</p>
            </div>
            <div className="phases">
              {([[ClipboardList, "Phase 1 · one term, 2 to 5 campuses", "The core", "Student record, attendance, timetable, fee vouchers, exam intelligence and the parent app."], [BookOpenCheck, "Phase 2 · academic visibility", "Learning every day", "Lesson plans, learning objectives, homework, daily reports and academic flags."], [Sparkles, "Phase 3 · support and AI", "Support and assistance", "Support plans, inclusion tools, then AI help with lesson plans, summaries and parent messages."]] as const).map(([I, s, h, p], i) => (
                <div key={h} className="rv" style={{ "--d": i } as React.CSSProperties}><span className="icon-tile"><I size={22} /></span><small>{s}</small><h3>{h}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap rv">
          <div className="cta">
            <div>
              <h2>See it from both sides of the school gate.</h2>
              <p>Sign in as a teacher, save today&apos;s attendance, then switch to the parent and read the report. No password.</p>
            </div>
            <Link className="btn btn-pulse" href="/signin">Open the live demo <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>

      <footer className="site-f">
        <div className="wrap">
          <div className="top">
            <div><Logo light /><p style={{ marginTop: 14, maxWidth: "26em" }}>An intelligent school platform for academic growth, parent engagement, inclusive learning and institutional insight.</p></div>
            <div><h4>Platform</h4><ul><li><a href="#platform">How it works</a></li><li><a href="#modules">Modules</a></li><li><a href="#exams">Exam intelligence</a></li><li><a href="#support">Learning support</a></li><li><a href="/atlas">Ecosystem atlas</a></li></ul></div>
            <div><h4>For</h4><ul><li><Link href="/signin">Head office</Link></li><li><Link href="/signin">Teachers</Link></li><li><Link href="/signin">Parents</Link></li></ul></div>
            <div><h4>Modules</h4><ul>{MODULES.slice(0, 6).map(([, t]) => <li key={t}>{t}</li>)}</ul></div>
          </div>
          <div className="base"><span>© {new Date().getFullYear()} EduPulse AI. Concept demo.</span><span>All names, schools and figures in the demo are made up.</span></div>
        </div>
      </footer>
    </>
  );
}
