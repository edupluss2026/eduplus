import type { Db, Flag, Plan, Role, Session } from "@/lib/data";
import { klass, staffOf } from "@/lib/data";

/** What each role may see. The screens ask this instead of deciding for themselves. */
export type Ctx = { d: Db; s: NonNullable<Session>; role: Role; myName: string; campusIds: string[]; classIds: string[]; studentIds: Set<string> };

export function makeCtx(d: Db, s: NonNullable<Session>): Ctx {
  const role = s.role;
  let campusIds = d.campuses.map((c) => c.id);
  let classIds = d.classes.map((c) => c.id);
  let myName = "";
  if (role === "student") {
    const me = d.students.find((x) => x.id === s.id)!;
    myName = me.name;
    classIds = [me.classId];
    campusIds = [me.campusId];
    return { d, s, role, myName, campusIds, classIds, studentIds: new Set([me.id]) };
  }
  if (role === "parent") {
    const p = d.parents.find((x) => x.id === s.id)!;
    myName = p.name;
    const kids = d.students.filter((x) => p.childIds.includes(x.id));
    classIds = [...new Set(kids.map((k) => k.classId))];
    campusIds = [...new Set(kids.map((k) => k.campusId))];
  } else {
    const me = staffOf(d, s.id);
    myName = me.name;
    if (role === "principal" || role === "coordinator") { campusIds = [me.campusId!]; classIds = d.classes.filter((c) => c.campusId === me.campusId).map((c) => c.id); }
    if (role === "section") { campusIds = [me.campusId!]; classIds = d.classes.filter((c) => c.campusId === me.campusId && me.grades?.includes(c.grade)).map((c) => c.id); }
    if (role === "teacher" || role === "montessori") { campusIds = [me.campusId!]; classIds = d.classes.filter((c) => c.teacherId === me.id).map((c) => c.id); }
  }
  const studentIds = new Set(d.students.filter((x) => classIds.includes(x.classId) && (role !== "parent" || d.parents.find((p) => p.id === s.id)!.childIds.includes(x.id))).map((x) => x.id));
  return { d, s, role, myName, campusIds, classIds, studentIds };
}

export function flagsFor(c: Ctx): Flag[] {
  const { d, role } = c;
  return d.flags.filter((f) => {
    if (!c.campusIds.includes(f.campusId)) return false;
    if (role === "student") return false;
    if (role === "accounts") return f.cat === "Fees";
    if (role === "inclusion") return f.cat === "Wellbeing" || f.cat === "Academic";
    if (role === "section") return (!!f.studentId && c.studentIds.has(f.studentId) && f.cat !== "Wellbeing" && f.cat !== "Fees") || f.owner === c.myName || (!!f.staffId && c.d.classes.some((k) => c.classIds.includes(k.id) && k.teacherId === f.staffId));
    if (role === "teacher" || role === "montessori") return (!!f.studentId && c.studentIds.has(f.studentId) && f.cat !== "Wellbeing") || f.owner === c.myName;
    /* Head office sees the network, but wellbeing concerns stay with the campus and the inclusion lead. */
    if (role === "office") return f.cat !== "Wellbeing";
    return true;
  });
}

/** Restricted plans open only for the inclusion lead, the plan owner and the child's class teacher. Everyone else sees that one exists. */
export function canOpenPlan(c: Ctx, p: Plan) {
  if (!p.restricted) return true;
  if (c.role === "inclusion" || p.owner === c.myName) return true;
  const s = c.d.students.find((x) => x.id === p.studentId);
  return !!s && klass(c.d, s.classId).teacherId === c.s.id;
}
export function plansFor(c: Ctx) {
  if (c.role === "parent" || c.role === "accounts" || c.role === "student") return [];
  if (c.role === "office" || c.role === "inclusion") return c.d.plans;
  return c.d.plans.filter((p) => c.studentIds.has(p.studentId));
}
export const ROLE_LABEL: Record<Role, string> = {
  office: "Head office", principal: "Principal", section: "Section head", coordinator: "Academic coordinator", teacher: "Class teacher", montessori: "Montessori teacher", accounts: "Accounts", inclusion: "Inclusion lead", parent: "Parent", student: "Student",
};
