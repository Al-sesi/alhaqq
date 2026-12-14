import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StudentLoginForm } from "@/components/portal/StudentLoginForm";
import { studentSignIn } from "@/app/portal-auth";
import { getStudentSession } from "@/lib/portal";
import { SchoolMark } from "@/components/SchoolMark";
import { school } from "@/config/school";

export const metadata: Metadata = {
  title: "Student sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function StudentLoginPage() {
  const student = await getStudentSession();
  if (student) redirect("/student");

  return (
    <div className="bg-secondary-light">
      <div className="mx-auto flex max-w-site flex-col items-center px-4 py-14 sm:px-6">
        <SchoolMark className="h-14 w-14" />
        <h1 className="mt-4 text-center font-heading text-2xl font-bold text-primary">
          Student sign in
        </h1>
        <p className="mt-2 max-w-md text-center text-sm text-primary/70">
          Sign in with the admission number and PIN from the school office. Snap your
          passport photograph once, then view your ID card and results.
        </p>

        <div className="mt-8 w-full max-w-md">
          <StudentLoginForm action={studentSignIn} />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-primary/70">
          <Link href="/parent/login" className="font-semibold hover:text-primary hover:underline">
            Parent sign in
          </Link>
          <Link href="/teacher/login" className="font-semibold hover:text-primary hover:underline">
            Teacher sign in
          </Link>
          <Link href="/portals" className="font-semibold hover:text-primary hover:underline">
            All portals
          </Link>
        </div>

        <p className="mt-6 max-w-md text-center text-xs text-primary/45">
          Lost your PIN? Ask your class teacher or the school office to reset it. Never share
          your PIN with another student.
        </p>
      </div>
    </div>
  );
}
