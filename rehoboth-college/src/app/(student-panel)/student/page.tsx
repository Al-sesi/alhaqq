import { redirect } from "next/navigation";
import Link from "next/link";
import { getStudentSession } from "@/lib/portal";
import { prepareMyPhotoUpload, confirmMyPhoto } from "@/app/student-actions";
import { PhotoUploadForm } from "@/components/portal/PhotoUploadForm";
import { IdCard } from "@/components/portal/IdCard";
import { PrintButton } from "@/components/portal/PrintButton";
import { storageUrl } from "@/lib/storage-url";

export const dynamic = "force-dynamic";

export default async function StudentIdPage() {
  const student = await getStudentSession();
  if (!student) redirect("/student/login");

  return (
    <div>
      <div className="print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary">My ID card</h1>
            <p className="mt-1 max-w-xl text-sm text-primary/60">
              {student.class_level} · <span className="font-mono">{student.admission_no}</span>.
              You only need to add your photograph — the school fills every other detail.
            </p>
          </div>
          <PrintButton label="Print / save PDF" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card print:hidden">
          <h2 className="font-heading text-lg font-bold text-primary">My photograph</h2>
          <p className="mb-4 mt-1 text-xs text-primary/50">
            This is the only thing you upload. Take it in a well-lit place, facing the camera.
          </p>
          <PhotoUploadForm
            prepare={prepareMyPhotoUpload}
            confirm={confirmMyPhoto}
            currentUrl={storageUrl(student.photo_path)}
            studentName={student.full_name}
          />
        </section>

        <section className="print:hidden rounded-2xl bg-secondary-light p-5">
          <h2 className="font-heading text-lg font-bold text-primary">About the card</h2>
          <ul className="mt-3 space-y-2 text-sm text-primary/70">
            <li>Your admission number is printed on the front and back.</li>
            <li>The card is issued once and stays valid while you are enrolled.</li>
            <li>Carry it every school day and show it when a staff member asks.</li>
            <li>If you find a card that is not yours, return it to the school office.</li>
          </ul>
          <Link href="/student/results" className="btn-primary mt-5 !px-4 !py-2 text-xs">
            View my results
          </Link>
        </section>
      </div>

      <div className="mt-8 flex flex-col items-center gap-6 print:mt-0 print:items-start">
        <IdCard student={student} />
        <IdCard student={student} showBack />
      </div>
    </div>
  );
}
