"use client";

import { useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { Settings } from "@/lib/settings";
import { useState } from "react";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await saveSettings(fd);
      if (result.ok) setMessage(result.message);
      else setError(result.message);
    });
  }

  const p = settings.portals;
  const s = settings.socials;

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <Section title="Contact details">
        <Field label="Phone numbers (one per line)">
          <textarea name="phones" rows={3} className="input" defaultValue={settings.phones.join("\n")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp number (digits only, with country code)">
            <input name="whatsapp" className="input" defaultValue={settings.whatsapp} />
          </Field>
          <Field label="Public email address">
            <input name="email" type="email" className="input" defaultValue={settings.email} />
          </Field>
        </div>
        <Field label="Opening hours">
          <input name="hours" className="input" defaultValue={settings.hours} />
        </Field>
      </Section>

      <Section title="Brand colours">
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField name="color_primary" label="Primary (deep rose)" defaultValue={settings.colors.primary} />
          <ColorField name="color_secondary" label="Secondary (light pink)" defaultValue={settings.colors.secondary} />
          <ColorField name="color_accent" label="Accent (rose)" defaultValue={settings.colors.accent} />
        </div>
        <p className="mt-2 text-xs text-primary/50">
          Note: colour changes here apply to content managed in the database.
          To fully rebrand the site, also update{" "}
          <code className="rounded bg-primary/5 px-1">tailwind.config.ts</code>{" "}
          and re-deploy.
        </p>
      </Section>

      <Section title="Social media links">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Facebook"><input name="social_facebook" className="input" defaultValue={s.facebook} /></Field>
          <Field label="Instagram"><input name="social_instagram" className="input" defaultValue={s.instagram} /></Field>
          <Field label="YouTube"><input name="social_youtube" className="input" defaultValue={s.youtube} /></Field>
          <Field label="Twitter / X"><input name="social_twitter" className="input" defaultValue={s.twitter} /></Field>
        </div>
      </Section>

      <Section title="External systems & portal links">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Online payment page"><input name="portal_payment" className="input" defaultValue={p.payment} /></Field>
          <Field label="External programmes site"><input name="portal_external" className="input" defaultValue={p.externalProgrammes} /></Field>
          <Field label="Student portal"><input name="portal_student" className="input" defaultValue={p.studentPortal} /></Field>
          <Field label="Parent portal"><input name="portal_parent" className="input" defaultValue={p.parentPortal} /></Field>
          <Field label="Cooperative member login"><input name="portal_cooperative" className="input" defaultValue={p.cooperativeLogin} /></Field>
        </div>
        <p className="mb-2 mt-6 text-sm font-bold text-primary">Class sites</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Creche"><input name="portal_creche" className="input" defaultValue={p.classSites.creche} /></Field>
          <Field label="Kindergarten 1"><input name="portal_kindergarten1" className="input" defaultValue={p.classSites.kindergarten1} /></Field>
          <Field label="Kindergarten 2"><input name="portal_kindergarten2" className="input" defaultValue={p.classSites.kindergarten2} /></Field>
          <Field label="Nursery 1"><input name="portal_nursery1" className="input" defaultValue={p.classSites.nursery1} /></Field>
          <Field label="Nursery 2"><input name="portal_nursery2" className="input" defaultValue={p.classSites.nursery2} /></Field>
          <Field label="Basic 1"><input name="portal_basic1" className="input" defaultValue={p.classSites.basic1} /></Field>
          <Field label="Basic 2"><input name="portal_basic2" className="input" defaultValue={p.classSites.basic2} /></Field>
          <Field label="Basic 3"><input name="portal_basic3" className="input" defaultValue={p.classSites.basic3} /></Field>
          <Field label="Basic 4"><input name="portal_basic4" className="input" defaultValue={p.classSites.basic4} /></Field>
          <Field label="Basic 5"><input name="portal_basic5" className="input" defaultValue={p.classSites.basic5} /></Field>
          <Field label="JSS 1"><input name="portal_jss1" className="input" defaultValue={p.classSites.jss1} /></Field>
          <Field label="JSS 2"><input name="portal_jss2" className="input" defaultValue={p.classSites.jss2} /></Field>
          <Field label="JSS 3"><input name="portal_jss3" className="input" defaultValue={p.classSites.jss3} /></Field>
          <Field label="SS 1"><input name="portal_ss1" className="input" defaultValue={p.classSites.ss1} /></Field>
          <Field label="SS 2"><input name="portal_ss2" className="input" defaultValue={p.classSites.ss2} /></Field>
          <Field label="SS 3"><input name="portal_ss3" className="input" defaultValue={p.classSites.ss3} /></Field>
        </div>
      </Section>

      <Section title="Site-wide announcement banner">
        <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
          <input type="checkbox" name="announcement_enabled" defaultChecked={settings.announcement.enabled} className="h-4 w-4" />
          Show the announcement banner on every page
        </label>
        <Field label="Message">
          <input name="announcement_message" className="input" defaultValue={settings.announcement.message} />
        </Field>
        <Field label="Optional link (e.g. /news/open-day)">
          <input name="announcement_link" className="input" defaultValue={settings.announcement.link} />
        </Field>
      </Section>

      <Section title="News flash ticker">
        <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
          <input type="checkbox" name="ticker_enabled" defaultChecked={settings.ticker.enabled} className="h-4 w-4" />
          Show the scrolling ticker (announcements in the CMS also appear here)
        </label>
        <Field label="Ticker message">
          <input name="ticker_message" className="input" defaultValue={settings.ticker.message} />
        </Field>
      </Section>

      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700" role="status">{message}</p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Saving…" : "Save Settings"}
      </button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-xl border border-primary/10 p-5">
      <legend className="px-2 text-sm font-bold uppercase tracking-wide text-primary/60">
        {title}
      </legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function ColorField({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" name={name} defaultValue={defaultValue} className="h-10 w-14 cursor-pointer rounded border border-primary/20" />
        <input name={`${name}_text`} defaultValue={defaultValue} className="input hidden" readOnly tabIndex={-1} aria-hidden="true" />
        <code className="text-xs text-primary/60">{defaultValue}</code>
      </span>
    </label>
  );
}
