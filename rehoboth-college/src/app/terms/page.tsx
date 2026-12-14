import type { Metadata } from "next";
import { school } from "@/config/school";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The terms that govern use of the school website — content accuracy, external portals and intellectual property.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms of Use"
        intro="The terms that govern use of this website — written plainly."
        crumbs={[{ label: "Terms of Use" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="prose-school mx-auto max-w-3xl">
          <h2>An informational website</h2>
          <p>
            This website exists to share information about {school.name} —
            admissions, academic life, calendar, news and services. Using the
            site means you accept these terms.
          </p>

          <h2>Content accuracy</h2>
          <p>
            We work hard to keep the information on this site accurate and up
            to date, including details that can change over time such as fees,
            dates and portal links. However, the school office remains the
            final source of truth — please confirm important details with the
            school before acting on them.
          </p>

          <h2>External portal links</h2>
          <p>
            Links to class sites, the online payment page, external programme
            sites and other portals open services operated by the school on
            separate domains. Those services have their own sign-in pages and
            may carry their own terms. We are not responsible for content hosted
            outside this website.
          </p>

          <h2>Intellectual property</h2>
          <p>
            The text, design, logo and other material on this website belong
            to {school.name} unless stated otherwise. Please do not copy or
            reuse them without the school&apos;s permission.
          </p>

          <h2>Governing law</h2>
          <p>
            These terms are governed by the laws of the country in which the
            school operates. Any dispute arising from the use of this website
            falls under the jurisdiction of the courts of that country.
          </p>
        </div>
      </div>
    </>
  );
}
