import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalLoginForm } from "@/components/portal/PortalLoginForm";
import { teacherSignIn } from "@/app/portal-auth";
import { requireTeacher } from "@/lib/portal";
import { SchoolMark } from "@/components/SchoolMark";
import { school } from "@/config/school";

export const metadata: Metadata = {
  title: "Teacher sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TeacherLoginPage() {
  const { teacher } = await requireTeacher();
  if (teacher) redirect("/teacher");

  return (
    <div className="bg-secondary-light">
      <div className="mx-auto flex max-w-site flex-col items-center px-4 py-14 sm:px-6">
        <SchoolMark className="h-14 w-14" />
        <h1 className="mt-4 text-center font-heading text-2xl font-bold text-primary">
          Class teacher sign in
        </h1>
        <p className="mt-2 max-w-md text-center text-sm text-primary/70">
          Enter CA1, CA2 and exam scores, then publish results for the{" "}
          {school.shortName} classes assigned to you.
        </p>

        <div className="mt-8 w-full max-w-md">
          <PortalLoginForm action={teacherSignIn} buttonLabel="Open teacher dashboard" />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-primary/70">
          <Link href="/parent/login" className="font-semibold hover:text-primary hover:underline">
            Parent sign in
          </Link>
          <Link href="/student/login" className="font-semibold hover:text-primary hover:underline">
            Student sign in
          </Link>
          <Link href="/portals" className="font-semibold hover:text-primary hover:underline">
            All portals
          </Link>
        </div>
      </div>
    </div>
  );
}
