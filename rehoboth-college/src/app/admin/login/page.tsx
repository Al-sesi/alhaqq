import type { Metadata } from "next";
import { school } from "@/config/school";
import { SchoolMark } from "@/components/SchoolMark";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Staff Sign In",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-primary px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center text-white">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-white p-2">
            <SchoolMark className="h-full w-full" />
          </span>
          <h1 className="mt-4 text-2xl font-bold">{school.name}</h1>
          <p className="mt-1 text-sm text-white/60">
            Administrator and teacher sign-in
          </p>
        </div>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-white/40">
          Access is by invitation only. Administrators open the dashboard and
          teachers open their class dashboard. Parents should use{" "}
          <a href="/parent/login" className="underline hover:text-white/70">
            Parent login
          </a>{" "}
          on the main website.
        </p>
      </div>
    </div>
  );
}
