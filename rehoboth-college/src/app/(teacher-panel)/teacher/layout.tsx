import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/portal";
import { PortalShell } from "@/components/portal/PortalShell";
import { teacherSignOut } from "@/app/portal-auth";
import { syncAcademicProgress } from "@/lib/academic";

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, teacher } = await requireTeacher();

  if (!user) redirect("/teacher/login");

  if (!teacher) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Teacher access not set up</h1>
        <p className="mt-2 text-sm text-primary/70">
          This account signed in but is not on the teacher list. Ask the school office to
          create your teacher dashboard.
        </p>
        <form action={teacherSignOut} className="mt-6">
          <button type="submit" className="btn-outline">
            Sign out
          </button>
        </form>
      </div>
    );
  }

  if (teacher.status !== "active") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Teacher access paused</h1>
        <p className="mt-2 text-sm text-primary/70">
          This teacher account is {teacher.status}, so it cannot open the portal or enter
          results. The school office can restore access.
        </p>
        <form action={teacherSignOut} className="mt-6">
          <button type="submit" className="btn-outline">
            Sign out
          </button>
        </form>
      </div>
    );
  }

  await syncAcademicProgress();

  return (
    <PortalShell
      eyebrow="Class teacher portal"
      name={teacher.full_name}
      homeHref="/teacher"
      nav={[
        { href: "/teacher", label: "Overview" },
        { href: "/teacher/results", label: "Results" },
        { href: "/teacher/feedback", label: "Parent feedback" },
      ]}
      signOut={teacherSignOut}
    >
      {children}
    </PortalShell>
  );
}
