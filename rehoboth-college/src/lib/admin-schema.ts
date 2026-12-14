/**
 * Registry describing every admin-editable table. The generic CRUD pages at
 * /admin/content/[table] render their lists and forms from this file, so
 * adding a managed table means adding an entry here.
 */

export type Column = {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "number" | "select" | "file";
  options?: string[];
  /** Preselected value when the field is empty (e.g. new records). */
  defaultValue?: string;
  required?: boolean;
  hint?: string;
};

export type TableDef = {
  table: string;
  label: string;
  /** Column shown as the row title in lists. */
  titleColumn: string;
  columns: Column[];
};

const statusColumn: Column = {
  name: "status",
  label: "Status",
  type: "select",
  options: ["published", "draft"],
  defaultValue: "published",
  hint: "New items go live immediately. Choose Draft only if you want to hide one.",
};

const fileColumn = (name: string, label: string, required = false): Column => ({
  name,
  label,
  type: "file",
  required,
  hint: "Max 8MB. Stored in the public uploads bucket.",
});

export const TABLES: Record<string, TableDef> = {
  news: {
    table: "news",
    label: "News & Posts",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", hint: "URL-friendly ID, e.g. inter-house-sports. Leave blank to auto-generate from the title." },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "body", label: "Body", type: "textarea" },
      fileColumn("image_path", "Image"),
      { name: "event_date", label: "Event date", type: "date" },
      statusColumn,
    ],
  },
  events: {
    table: "events",
    label: "Events",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "event_date", label: "Date", type: "date", required: true },
      { name: "location", label: "Location", type: "text" },
      statusColumn,
    ],
  },
  calendar_entries: {
    table: "calendar_entries",
    label: "Academic Calendar",
    titleColumn: "title",
    columns: [
      { name: "term", label: "Term", type: "text", required: true, hint: "e.g. First Term, Second Term, Third Term, Summer" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "start_date", label: "Start date", type: "date", required: true },
      { name: "end_date", label: "End date", type: "date" },
      statusColumn,
    ],
  },
  gallery_images: {
    table: "gallery_images",
    label: "Gallery",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Title", type: "text" },
      { name: "alt", label: "Alt text (accessibility)", type: "text" },
      fileColumn("image_path", "Image", true),
      { name: "sort_order", label: "Sort order", type: "number", hint: "Lower numbers appear first." },
      statusColumn,
    ],
  },
  downloads: {
    table: "downloads",
    label: "Downloads Library",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "category", label: "Category", type: "text", hint: "e.g. admissions, general, cooperative, medical" },
      fileColumn("file_path", "File"),
      { name: "external_url", label: "…or external URL", type: "text", hint: "If set and no file uploaded, this link is used instead." },
      statusColumn,
    ],
  },
  governors: {
    table: "governors",
    label: "Board of Governors",
    titleColumn: "name",
    columns: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", hint: "e.g. Chairman, Member, Secretary" },
      { name: "bio", label: "Bio", type: "textarea" },
      fileColumn("photo_path", "Portrait photo"),
      { name: "sort_order", label: "Sort order", type: "number" },
      statusColumn,
    ],
  },
  staff: {
    table: "staff",
    label: "Staff Profiles",
    titleColumn: "name",
    columns: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text" },
      { name: "bio", label: "Bio", type: "textarea" },
      fileColumn("photo_path", "Photo"),
      { name: "sort_order", label: "Sort order", type: "number" },
      statusColumn,
    ],
  },
  careers: {
    table: "careers",
    label: "Job Listings",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Job title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", hint: "Leave blank to auto-generate from the title." },
      { name: "description", label: "Description", type: "textarea" },
      { name: "requirements", label: "Requirements", type: "textarea" },
      { name: "deadline", label: "Application deadline", type: "date" },
      statusColumn,
    ],
  },
  achievements: {
    table: "achievements",
    label: "Achievements",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "detail", label: "Detail", type: "textarea" },
      { name: "year", label: "Year", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number" },
      statusColumn,
    ],
  },
  fees: {
    table: "fees",
    label: "Fees",
    titleColumn: "title",
    columns: [
      { name: "title", label: "Fee item", type: "text", required: true, hint: "e.g. JSS 1 tuition" },
      { name: "programme", label: "Programme", type: "text", hint: "e.g. Junior School, Senior School" },
      { name: "amount", label: "Amount", type: "text", hint: "Display text only, e.g. 150,000" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "sort_order", label: "Sort order", type: "number" },
      statusColumn,
    ],
  },
  announcements: {
    table: "announcements",
    label: "Announcements (News Flash)",
    titleColumn: "message",
    columns: [
      { name: "message", label: "Message", type: "textarea", required: true, hint: "Published announcements scroll in the site-wide news flash ticker." },
      { name: "link", label: "Link (optional)", type: "text", hint: "e.g. /news/inter-house-sports" },
      statusColumn,
    ],
  },
};

export const TABLE_KEYS = Object.keys(TABLES);
