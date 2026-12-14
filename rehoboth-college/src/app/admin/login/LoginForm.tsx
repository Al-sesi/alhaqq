"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: auth, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError || !auth.user) {
        setError("Invalid email or password.");
        return;
      }

      // Staff sign-in: administrators and teachers both use this page, and
      // each lands on their own dashboard. Parents use Parent login on the
      // public website, but are still routed correctly if they sign in here.
      const { data: isAdmin } = await supabase.rpc("is_admin");
      if (isAdmin) {
        router.push("/admin");
        router.refresh();
        return;
      }

      const { data: teacher } = await supabase
        .from("teachers")
        .select("user_id, status")
        .eq("user_id", auth.user.id)
        .maybeSingle();
      if (teacher) {
        if (teacher.status !== "active") {
          await supabase.auth.signOut();
          setError(
            `This teacher account is ${teacher.status}. Contact the school office if you think this is a mistake.`,
          );
          return;
        }
        router.push("/teacher");
        router.refresh();
        return;
      }

      const { data: parent } = await supabase
        .from("parents")
        .select("user_id, status")
        .eq("user_id", auth.user.id)
        .maybeSingle();
      if (parent) {
        if (parent.status !== "active") {
          await supabase.auth.signOut();
          setError(
            "This parent account has been blocked by the school. Contact the school office.",
          );
          return;
        }
        router.push("/parent");
        router.refresh();
        return;
      }

      await supabase.auth.signOut();
      setError(
        "This account is not linked to the school. Contact the school office.",
      );
    } catch {
      setError("Sign-in is unavailable right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl bg-white p-6 shadow-xl"
    >
      <div>
        <label htmlFor="login-email" className="label">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="login-password" className="label">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
        />
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="btn-primary w-full disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}
