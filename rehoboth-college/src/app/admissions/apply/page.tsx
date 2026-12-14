import type { Metadata } from "next";
import { school } from "@/config/school";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";
import { AdmissionApplyForm } from "@/components/forms/AdmissionApplyForm";

export const metadata: Metadata = {
  title: "Apply Online",
  description:
    "Complete the school's online admission application form. The school responds using the contact details you provide.",
};

export default async function ApplyPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        title="Apply for Admission"
        intro="Complete the form below and the school will follow up with you directly."
        crumbs={[{ href: "/admissions", label: "Admissions" }, { label: "Apply Online" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <p className="leading-relaxed text-primary/80">
            Thank you for choosing {school.name}. Fields marked as required
            must be completed before the form can be submitted. Once your
            application is received, the school will contact you on the phone
            number you provide to discuss the next steps, including any
            assessment and enrolment.
          </p>

          <div className="card mt-8">
            <AdmissionApplyForm
              whatsapp={settings.whatsapp}
              phone={settings.phones[0] ?? ""}
              schoolName={school.name}
            />
          </div>

          <p className="mt-6 text-sm text-primary/60">
            Prefer to apply in person? Contact the school office
            {school.hours ? ` during ${school.hours}` : ""} to ask about a paper
            application form.
          </p>
        </div>
      </div>
    </>
  );
}
