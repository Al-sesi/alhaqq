import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { IdCard } from "@/components/portal/IdCard";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

export default async function StudentIdCardPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (!student) notFound();

  return (
    <div>
      <div className="print:hidden">
        <Link
          href={`/admin/students/${student.id}`}
          className="text-sm font-medium text-accent hover:underline"
        >
          ← {student.full_name}
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary">Student ID card</h1>
            <p className="mt-1 text-sm text-primary/60">
              Front and back. Use Print → Save as PDF, or print on card and cut along
              the edge. The student&apos;s portal PIN is never printed here.
            </p>
          </div>
          <PrintButton />
        </div>
        {!student.photo_path ? (
          <p className="mt-4 rounded-lg bg-secondary-light px-4 py-3 text-sm text-primary/80">
            This student has no photo yet, so the card shows their initials.{" "}
            <Link href={`/admin/students/${student.id}`} className="font-semibold underline">
              Add a photo
            </Link>
            .
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col items-center gap-6 print:mt-0 print:items-start">
        <IdCard student={student} />
        <IdCard student={student} showBack />
      </div>
    </div>
  );
}
