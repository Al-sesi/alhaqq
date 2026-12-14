import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Staff Cooperative Society",
  description:
    "The Staff Cooperative Society — a society run by staff, for staff, built on savings and mutual support.",
};

export default async function CooperativePage() {
  const settings = await getSettings();
  const loginUrl = settings.portals.cooperativeLogin;

  return (
    <>
      <PageHeader
        title="Staff Cooperative Society"
        intro="A society run by staff, for staff — built on savings and mutual support."
        crumbs={[{ label: "Staff Cooperative Society" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="prose-school mx-auto max-w-3xl">
          <p>
            The Staff Cooperative Society is a cooperative society run for the
            welfare of staff members. It exists to encourage regular savings
            and to provide mutual support among members.
          </p>
          <p>
            Cooperative society forms and related documents are available from
            the Downloads library and from the school office.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center gap-4">
          {loginUrl ? (
            <a
              href={loginUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Member Login ↗
            </a>
          ) : null}
          <Link href="/downloads" className="btn-outline">
            Downloads Library
          </Link>
          <Link href="/contact" className="btn-outline">
            Contact the School
          </Link>
        </div>
      </div>
    </>
  );
}
