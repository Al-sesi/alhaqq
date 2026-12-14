"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveRecord } from "@/app/admin/actions";
import { TABLES, type Column } from "@/lib/admin-schema";
import { createClient } from "@/lib/supabase/client";
import { storageUrl } from "@/lib/storage-url";
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT } from "@/lib/utils";

export function RecordForm({
  tableKey,
  id,
  record,
}: {
  tableKey: string;
  id: string | null;
  record: Record<string, unknown>;
}) {
  const def = TABLES[tableKey];
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await saveRecord(tableKey, id, fd);
      if (result.ok) {
        setMessage(result.message);
        router.refresh();
        if (!id) router.push(`/admin/content/${tableKey}`);
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {def.columns.map((col) => (
        <Field key={col.name} col={col} value={record[col.name]} />
      ))}
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
          {message}
        </p>
      ) : null}
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <LinkBack tableKey={tableKey} />
      </div>
    </form>
  );
}

function LinkBack({ tableKey }: { tableKey: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push(`/admin/content/${tableKey}`)}
      className="btn-outline"
    >
      Cancel
    </button>
  );
}

function Field({
  col,
  value,
}: {
  col: Column;
  value: unknown;
}) {
  const strVal = value === null || value === undefined ? "" : String(value);
  const id = `f-${col.name}`;

  if (col.type === "textarea") {
    return (
      <div>
        <label htmlFor={id} className="label">
          {col.label}
          {col.required ? " *" : ""}
        </label>
        <textarea id={id} name={col.name} rows={6} defaultValue={strVal} className="input" />
        <Hint text={col.hint} />
      </div>
    );
  }
  if (col.type === "select") {
    return (
      <div>
        <label htmlFor={id} className="label">
          {col.label}
          {col.required ? " *" : ""}
        </label>
        <select
          id={id}
          name={col.name}
          defaultValue={strVal || col.defaultValue || col.options?.[0]}
          className="input"
        >
          {col.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <Hint text={col.hint} />
      </div>
    );
  }
  if (col.type === "file") {
    return <FileField col={col} existing={strVal} />;
  }
  return (
    <div>
      <label htmlFor={id} className="label">
        {col.label}
        {col.required ? " *" : ""}
      </label>
      <input
        id={id}
        name={col.name}
        type={col.type === "date" ? "date" : col.type === "number" ? "number" : "text"}
        defaultValue={strVal}
        className="input"
      />
      <Hint text={col.hint} />
    </div>
  );
}

function FileField({ col, existing }: { col: Column; existing: string }) {
  const [path, setPath] = useState(existing);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    if (file.size > MAX_UPLOAD_BYTES) {
      setErr("File is larger than 8MB.");
      e.target.value = "";
      return;
    }
    setBusy(true);
    try {
      const safeName = file.name.replace(/[^\w.-]+/g, "_");
      const target = `admin/${Date.now()}-${safeName}`;
      const supabase = createClient();
      const { error: upErr } = await supabase.storage
        .from("uploads")
        .upload(target, file, { cacheControl: "3600", upsert: false });
      if (upErr) throw new Error(upErr.message);
      setPath(target);
    } catch (err) {
      setErr(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const currentUrl = storageUrl(path);

  return (
    <div>
      <span className="label">{col.label}</span>
      <input
        type="file"
        accept={UPLOAD_ACCEPT}
        onChange={onUpload}
        disabled={busy}
        className="block w-full text-sm text-primary/70 file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
      />
      <input type="hidden" name={col.name} value={path} />
      {path ? (
        <p className="mt-2 break-all text-xs text-green-700">
          Uploaded: {path}
          {currentUrl ? (
            <>
              {" — "}
              <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="underline">
                view
              </a>
            </>
          ) : null}
        </p>
      ) : null}
      {err ? (
        <p className="mt-1 text-xs text-red-700" role="alert">{err}</p>
      ) : null}
      <Hint text={col.hint} />
    </div>
  );
}

function Hint({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="mt-1 text-xs text-primary/50">{text}</p>;
}
