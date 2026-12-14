import Image from "next/image";
import { SchoolMark } from "@/components/SchoolMark";
import { school } from "@/config/school";
import { storageUrl } from "@/lib/storage-url";
import type { StudentRecord } from "@/lib/portal";
import { formatDate } from "@/lib/utils";

type IdCardStudent = Pick<
  StudentRecord,
  | "full_name"
  | "admission_no"
  | "date_of_birth"
  | "guardian_name"
  | "guardian_phone"
  | "photo_path"
>;

export function IdCard({
  student,
  showBack = false,
}: {
  student: IdCardStudent;
  showBack?: boolean;
}) {
  const photo = storageUrl(student.photo_path);
  const initials = student.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="w-full max-w-[430px]">
      <div className="print-card relative overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-primary/10">
        <div className="relative overflow-hidden bg-primary px-5 py-4 text-white">
          <span className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
          <span className="absolute -bottom-12 right-14 h-24 w-24 rounded-full bg-secondary/20" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white p-1">
              <SchoolMark className="h-full w-full" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[13px] font-bold uppercase leading-tight tracking-wide">
                {school.name}
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-secondary">
                Student identification card
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4 px-5 py-5">
          <div className="shrink-0">
            {photo ? (
              <Image
                src={photo}
                alt={`Passport photograph of ${student.full_name}`}
                width={96}
                height={112}
                className="h-28 w-24 rounded-lg object-cover ring-1 ring-primary/10"
              />
            ) : (
              <div className="flex h-28 w-24 items-center justify-center rounded-lg bg-secondary-light font-heading text-2xl font-bold text-primary/50 ring-1 ring-primary/10">
                {initials || "ID"}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary/50">
              Name
            </p>
            <p className="break-words font-heading text-lg font-bold leading-tight text-primary">
              {student.full_name}
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
              <div>
                <dt className="text-primary/50">Admission no.</dt>
                <dd className="font-semibold text-primary">{student.admission_no}</dd>
              </div>
              <div>
                <dt className="text-primary/50">Date of birth</dt>
                <dd className="font-semibold text-primary">
                  {student.date_of_birth ? formatDate(student.date_of_birth) : "—"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-primary/50">Guardian name</dt>
                <dd className="font-semibold text-primary">{student.guardian_name || "—"}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-primary/50">Guardian phone</dt>
                <dd className="font-semibold text-primary">{student.guardian_phone || "—"}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 bg-secondary-light px-5 py-2 text-[9px] font-semibold uppercase tracking-wide text-primary/70">
          <span>Issued once — valid while enrolled</span>
          <span className="font-mono">{student.admission_no}</span>
        </div>
      </div>

      {showBack ? (
        <div className="print-card mt-5 rounded-2xl bg-white p-5 text-[11px] text-primary/80 shadow-md ring-1 ring-primary/10">
          <p className="font-heading text-sm font-bold text-primary">
            This card remains school property
          </p>
          <p className="mt-2 leading-relaxed">
            If found, please return it to the school office. The card must be
            presented on request by authorised school staff and is not
            transferable.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-6 text-[10px]">
            <div>
              <div className="h-8 border-b border-primary/30" />
              <p className="mt-1 text-primary/50">Student&apos;s signature</p>
            </div>
            <div>
              <div className="h-8 border-b border-primary/30" />
              <p className="mt-1 text-primary/50">Principal&apos;s signature</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
