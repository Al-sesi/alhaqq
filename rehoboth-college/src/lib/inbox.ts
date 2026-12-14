/** Shared inbox metadata — imported by both server actions and UI. */

export const INBOX_TABLES = {
  enquiries: "enquiries",
  admissions: "admission_applications",
  jobs: "job_applications",
} as const;

export type InboxType = keyof typeof INBOX_TABLES;

export const INBOX_STATUSES = ["new", "contacted", "admitted", "closed"] as const;
