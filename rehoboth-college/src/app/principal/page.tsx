import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Principal's Message",
  description:
    "A welcome message from the Principal to prospective families and students.",
};

export default function PrincipalPage() {
  return (
    <>
      <PageHeader
        title="Principal's Message"
        intro="A word of welcome to every prospective family."
        crumbs={[{ label: "Principal's Message" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="prose-school max-w-3xl">
          <p>Dear parents, guardians and prospective students,</p>
          <p>
            Thank you for visiting the school website. Choosing a school is one
            of the most important decisions a family makes, and we are glad you
            are taking the time to learn about us.
          </p>
          <p>
            Explore the admissions pages to see how to apply, read the
            school&apos;s latest news, or contact the school office with any
            questions. We will be glad to help.
          </p>
          <p className="mt-8">
            Warm regards,
            <br />
            <span className="font-semibold text-primary">The Principal</span>
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/admissions" className="btn-primary">
            Admissions
          </Link>
          <Link href="/contact" className="btn-outline">
            Contact the School
          </Link>
        </div>
      </div>
    </>
  );
}
