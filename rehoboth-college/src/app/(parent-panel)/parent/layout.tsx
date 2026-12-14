import { redirect } from "next/navigation";
import { requireParent } from "@/lib/portal";
import { PortalShell } from "@/components/portal/PortalShell";
import { parentSignOut } from "@/app/portal-auth";
import { syncAcademicProgress } from "@/lib/academic";

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const { user, parent } = await requireParent();

  if (!user) redirect("/parent/login");

  if (!parent) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Parent access not set up</h1>
        <p className="mt-2 text-sm text-primary/70">
          This account signed in but is not on the parent list. Ask the school office to
          create your parent account.
        </p>
        <form action={parentSignOut} className="mt-6">
          <button type="submit" className="btn-outline">
            Sign out
          </button>
        </form>
      </div>
    );
  }

  if (parent.status !== "active") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Parent access blocked</h1>
        <p className="mt-2 text-sm text-primary/70">
          The school has blocked this parent account, so it cannot open the portal. If you
          think this is a mistake, contact the school office.
        </p>
        <form action={parentSignOut} className="mt-6">
          <button type="submit" className="btn-outline">
            Sign out
          </button>
        </form>
      </div>
    );
  }

  await syncAcademicProgress();

  return (
    <PortalShell
      eyebrow="Parent portal"
      name={parent.full_name}
      homeHref="/parent"
      nav={[
        { href: "/parent", label: "Overview" },
        { href: "/parent/results", label: "Results" },
        { href: "/parent/id-card", label: "ID card" },
        { href: "/parent/feedback", label: "Complaints & reviews" },
      ]}
      signOut={parentSignOut}
    >
      {children}
    </PortalShell>
  );
}
