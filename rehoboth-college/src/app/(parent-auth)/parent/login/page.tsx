import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalLoginForm } from "@/components/portal/PortalLoginForm";
import { parentSignIn } from "@/app/portal-auth";
import { requireParent } from "@/lib/portal";
import { SchoolMark } from "@/components/SchoolMark";
import { school } from "@/config/school";

export const metadata: Metadata = {
  title: "Parent sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ParentLoginPage() {
  const { parent } = await requireParent();
  if (parent) redirect("/parent");

  return (
    <div className="bg-secondary-light">
      <div className="mx-auto flex max-w-site flex-col items-center px-4 py-14 sm:px-6">
        <SchoolMark className="h-14 w-14" />
        <h1 className="mt-4 text-center font-heading text-2xl font-bold text-primary">
          Parent sign in
        </h1>
        <p className="mt-2 max-w-md text-center text-sm text-primary/70">
          View your child&apos;s published results, print the report sheet and ID card, and
          send complaints or reviews to {school.shortName}.
        </p>

        <div className="mt-8 w-full max-w-md">
          <PortalLoginForm action={parentSignIn} buttonLabel="Open parent dashboard" />
        </div>

        <p className="mt-3 text-center text-xs text-primary/50">
          Accounts are created by the school office. If you cannot sign in, contact the school.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-primary/70">
          <Link href="/teacher/login" className="font-semibold hover:text-primary hover:underline">
            Teacher sign in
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
