import { redirect } from "next/navigation";
import { requireParent, getParentChildren } from "@/lib/portal";
import { IdCard } from "@/components/portal/IdCard";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

export default async function ParentIdCardPage({
  searchParams,
}: {
  searchParams: { child?: string };
}) {
  const { supabase, parent } = await requireParent();
  if (!parent) redirect("/parent/login");

  const children = await getParentChildren(supabase, parent.user_id);

  if (children.length === 0) {
    return (
      <div className="card">
        <h1 className="font-heading text-xl font-bold text-primary">No child linked</h1>
        <p className="mt-2 text-sm text-primary/60">
          Contact the school office with your child&apos;s admission number so they can link
          the record to your account.
        </p>
      </div>
    );
  }

  const child =
    children.find((c) => c.id === searchParams.child) ?? children[0];

  return (
    <div>
      <div className="print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary">Student ID card</h1>
            <p className="mt-1 max-w-xl text-sm text-primary/60">
              The school fills every detail on the card; the student only supplies a passport
              photograph. Print it, or save it to your phone and show it at the gate.
            </p>
          </div>
          <PrintButton label="Print / save PDF" />
        </div>

        {children.length > 1 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {children.map((c) => (
              <a
                key={c.id}
                href={`/parent/id-card?child=${c.id}`}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  c.id === child.id
                    ? "bg-primary text-white"
                    : "bg-white text-primary/70 ring-1 ring-primary/10 hover:text-primary"
                }`}
              >
                {c.full_name}
              </a>
            ))}
          </div>
        ) : null}

        {!child.photo_path ? (
          <p className="mt-4 rounded-lg bg-secondary-light px-4 py-3 text-sm text-primary/80">
            No photo on record yet. The student can add one by signing in to the student
            portal with their admission number and PIN, or the school office can upload it.
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col items-center gap-6 print:mt-0 print:items-start">
        <IdCard student={child} />
        <IdCard student={child} showBack />
      </div>
    </div>
  );
}
