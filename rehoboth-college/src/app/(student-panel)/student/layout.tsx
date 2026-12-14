import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/portal";
import { PortalShell } from "@/components/portal/PortalShell";
import { studentSignOut } from "@/app/portal-auth";
import { syncAcademicProgress } from "@/lib/academic";

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const student = await getStudentSession();
  if (!student) redirect("/student/login");

  await syncAcademicProgress();

  return (
    <PortalShell
      eyebrow="Student portal"
      name={student.full_name}
      homeHref="/student"
      nav={[
        { href: "/student", label: "My ID card" },
        { href: "/student/results", label: "My results" },
      ]}
      signOut={studentSignOut}
    >
      {children}
    </PortalShell>
  );
}
