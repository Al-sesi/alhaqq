import { getSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Settings & Links</h1>
      <p className="mt-1 text-sm text-primary/60">
        These values override the defaults in{" "}
        <code className="rounded bg-primary/5 px-1">src/config/school.ts</code>.
        Saved changes appear on the public site immediately.
      </p>
      <div className="card mt-6">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
