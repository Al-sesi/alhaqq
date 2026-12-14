/** Shared academic helpers: classes, terms, sessions, grading and score formatting. */

export const CLASS_LEVELS = [
  "Creche",
  "Kindergarten 1",
  "Kindergarten 2",
  "Nursery 1",
  "Nursery 2",
  "Basic 1",
  "Basic 2",
  "Basic 3",
  "Basic 4",
  "Basic 5",
  "JSS 1",
  "JSS 2",
  "JSS 3",
  "SS 1",
  "SS 2",
  "SS 3",
] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const TERMS = [
  { value: "first", label: "First Term", short: "1st" },
  { value: "second", label: "Second Term", short: "2nd" },
  { value: "third", label: "Third Term", short: "3rd" },
] as const;
export type Term = (typeof TERMS)[number]["value"];

export const CA1_MAX = 20;
export const CA2_MAX = 20;
export const EXAM_MAX = 60;
export const SUBJECT_TOTAL = CA1_MAX + CA2_MAX + EXAM_MAX;

/** Common subject suggestions. Teachers can still type any subject name. */
export const SUBJECT_SUGGESTIONS = [
  "English Language",
  "Mathematics",
  "Basic Science",
  "Basic Technology",
  "Social Studies",
  "Civic Education",
  "Computer Studies",
  "Agricultural Science",
  "Business Studies",
  "Home Economics",
  "French",
  "Islamic Studies",
  "Christian Religious Studies",
  "Arabic",
  "Yoruba",
  "Further Mathematics",
  "Biology",
  "Chemistry",
  "Physics",
  "Geography",
  "Economics",
  "Government",
  "Literature-in-English",
  "Financial Accounting",
  "Commerce",
];

export function termLabel(term: string): string {
  return TERMS.find((t) => t.value === term)?.label ?? term;
}

export function termShort(term: string): string {
  return TERMS.find((t) => t.value === term)?.short ?? term;
}

/** Academic session that a date belongs to (September to August). */
export function currentSession(date = new Date()): string {
  const year = date.getFullYear();
  const start = date.getMonth() >= 8 ? year : year - 1;
  return `${start}/${start + 1}`;
}

export function sessionOptions(count = 6): string[] {
  const now = new Date();
  const year = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: count }, (_, i) => `${year - i}/${year - i + 1}`);
}

export type Grade = {
  grade: "A" | "B" | "C" | "D" | "E" | "F";
  remark: string;
  className: string;
};

/** Simple school-wide grading scale. */
export function gradeFor(total: number): Grade {
  if (total >= 70) return { grade: "A", remark: "Excellent", className: "bg-green-100 text-green-800" };
  if (total >= 60) return { grade: "B", remark: "Very good", className: "bg-emerald-100 text-emerald-800" };
  if (total >= 50) return { grade: "C", remark: "Good", className: "bg-sky-100 text-sky-800" };
  if (total >= 45) return { grade: "D", remark: "Credit", className: "bg-amber-100 text-amber-800" };
  if (total >= 40) return { grade: "E", remark: "Pass", className: "bg-orange-100 text-orange-800" };
  return { grade: "F", remark: "Needs support", className: "bg-red-100 text-red-800" };
}

export function formatScore(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Convert a number input to a score clamped to a maximum, or 0 when blank. */
export function parseScore(raw: FormDataEntryValue | null, max: number): number | null {
  if (typeof raw !== "string" || raw.trim() === "") return 0;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n * 2) / 2;
}

export function summaryRemark(average: number): string {
  if (average >= 75) return "An outstanding result. Keep up the excellent work.";
  if (average >= 65) return "A very good result. Continue to work hard.";
  if (average >= 55) return "A good result with room for further improvement.";
  if (average >= 45) return "A fair result. More revision is needed next term.";
  return "This result needs closer support at home and in school.";
}
