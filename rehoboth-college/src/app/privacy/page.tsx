import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How the school handles personal information submitted through this website — what is collected, how it is stored and how it is used.",
};

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        title="Privacy Policy"
        intro="How we handle the information you share with us — in plain language."
        crumbs={[{ label: "Privacy Policy" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="prose-school mx-auto max-w-3xl">
          <p>
            This policy explains, in plain language, what information this
            website collects, why we collect it, and how we look after it.
          </p>

          <h2>What we collect</h2>
          <p>
            We collect information only when you choose to give it to us
            through the forms on this website:
          </p>
          <ul>
            <li>
              Contact form submissions — your name, phone number, email address
              and your message.
            </li>
            <li>
              Admission applications — the details you provide about yourself
              and your child, plus any documents you upload in support of the
              application.
            </li>
            <li>
              Job applications — your personal details and any CV or supporting
              documents you attach.
            </li>
          </ul>

          <h2>Where your information is stored</h2>
          <p>
            Information submitted through this site is stored in our Supabase
            database, hosted securely in the cloud. Access is restricted to
            authorised school administrators who need it to do their jobs.
          </p>

          <h2>How we use it</h2>
          <p>
            We use what you send us only to handle the matter you contacted us
            about — processing an admission application, responding to an
            enquiry, or considering a job application. We do not use your
            information for anything else, and we do not send marketing
            messages unless you have asked us to.
          </p>

          <h2>Sharing</h2>
          <p>
            We do not sell, rent or share your personal information with third
            parties. Your details stay within the school’s administration.
          </p>

          <h2>Cookies</h2>
          <p>
            This website uses cookies only where they are needed to keep you
            signed in to school services. We do not use tracking or advertising
            cookies.
          </p>

          <h2>Your questions</h2>
          <p>
            If you would like to ask about the information we hold about you,
            or would like it corrected or removed, please{" "}
            {settings.email ? (
              <>
                contact us at{" "}
                <a
                  href={`mailto:${settings.email}`}
                  className="text-accent underline"
                >
                  {settings.email}
                </a>{" "}
                or use the contact form.
              </>
            ) : (
              <>
                use the <a href="/contact" className="text-accent underline">contact form</a>.
              </>
            )}{" "}
            We will be glad to help.
          </p>
        </div>
      </div>
    </>
  );
}
