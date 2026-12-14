/**
 * School website — single source of truth for all school details.
 *
 * The school name is set. The remaining facts (address, phones, email,
 * WhatsApp, hours, motto, socials, portal links) are empty placeholders —
 * fill them in only once the school has confirmed them. Never publish a fact
 * you have not verified.
 *
 * The admin dashboard can also override phones, WhatsApp, email, hours,
 * colours, socials and portal links in the Supabase `settings` table; those
 * overrides are merged at read time in src/lib/settings.ts.
 */

export type School = {
  name: string;
  shortName: string;
  legalType: string;
  established: string;
  motto: string;
  address: {
    line1: string;
    area: string;
    city: string;
    state: string;
    country: string;
    mapsQuery: string;
  };
  phones: string[];
  whatsapp: string;
  email: string;
  otherEmails: string[];
  hours: string;
  days: string;
  mission: string;
  calendar: { terms: string; summer: string };
  socials: {
    facebook: string;
    instagram: string;
    youtube: string;
    twitter: string;
  };
};

export const school: School = {
  /** Full registered name, used in page titles, metadata and legal text. */
  name: "Al-Haqq Scholars Schools and Golden College",
  /** Shorter form for the site header and other tight spaces. */
  shortName: "Al-Haqq Scholars",
  /** e.g. "Private, co-educational secondary school". Left blank until confirmed. */
  legalType: "",
  /** Year or date the school was established. Left blank until confirmed. */
  established: "",
  /** e.g. "Learning for life". Left blank until confirmed. */
  motto: "",

  address: {
    line1: "",
    area: "",
    city: "",
    state: "",
    country: "",
    mapsQuery: "",
  },

  /** Add verified numbers, including country code, e.g. "+234 800 000 0000". */
  phones: [],

  /** WhatsApp number in international format without spaces, e.g. "+2348000000000". */
  whatsapp: "",

  /** Public-facing email address. */
  email: "",
  /** Additional addresses kept for reference only — not displayed. */
  otherEmails: [],

  /** e.g. "7:30am – 4:00pm". */
  hours: "",
  /** e.g. "Mondays – Fridays". */
  days: "",

  /** Mission statement, when confirmed. */
  mission: "",

  calendar: {
    terms: "",
    summer: "",
  },

  socials: {
    facebook: "",
    instagram: "",
    youtube: "",
    twitter: "",
  },
};

/**
 * External systems linked from the Portals hub.
 * All editable from Admin → Settings. Empty links are hidden on the site.
 */
export type Portals = {
  payment: string;
  classSites: {
    creche: string;
    kindergarten1: string;
    kindergarten2: string;
    nursery1: string;
    nursery2: string;
    basic1: string;
    basic2: string;
    basic3: string;
    basic4: string;
    basic5: string;
    jss1: string;
    jss2: string;
    jss3: string;
    ss1: string;
    ss2: string;
    ss3: string;
  };
  externalProgrammes: string;
  studentPortal: string;
  parentPortal: string;
  cooperativeLogin: string;
};

export const portals: Portals = {
  payment: "",
  classSites: {
    creche: "",
    kindergarten1: "",
    kindergarten2: "",
    nursery1: "",
    nursery2: "",
    basic1: "",
    basic2: "",
    basic3: "",
    basic4: "",
    basic5: "",
    jss1: "",
    jss2: "",
    jss3: "",
    ss1: "",
    ss2: "",
    ss3: "",
  },
  externalProgrammes: "",
  studentPortal: "",
  parentPortal: "",
  cooperativeLogin: "",
};

/** Brand palette — mirrors tailwind.config.ts. */
export const brand = {
  primary: "#6e1a3d",
  secondary: "#f7c8d6",
  accent: "#b23a66",
} as const;

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercelHost ? `https://${vercelHost}` : "https://al-haqq-scholars.vercel.app");

/**
 * Programmes offered. Empty by default — add entries only when confirmed.
 * Each entry needs a unique slug used for the on-page anchor.
 */
export const programmes: {
  slug: string;
  title: string;
  range: string;
  summary: string;
}[] = [];

/** Recorded achievements. Empty by default; the admin dashboard also manages these. */
export const achievements: {
  year: string;
  title: string;
  detail: string;
}[] = [];

/**
 * Identity themes / values. Empty by default. Add entries only when the
 * school has confirmed the wording it wants to use.
 */
export const identityThemes: { title: string; text: string }[] = [];

/**
 * FAQ. These answers describe how this website works and are safe to publish
 * before the school's own details are supplied. Replace or extend them with
 * confirmed school information.
 */
export const faqs = [
  {
    q: "How do I apply?",
    a: "Start from the Admissions page and complete the online application form. The form will confirm when your application has been received.",
  },
  {
    q: "What happens after I apply?",
    a: "The school reviews each application and contacts the applicant using the phone number and email address provided on the form.",
  },
  {
    q: "Can I upload documents with my application?",
    a: "Yes. Supporting documents can be attached to the online application, subject to the file size limit shown on the form.",
  },
  {
    q: "How do I contact the school?",
    a: "Use the contact form on the Contact page. Verified phone, WhatsApp and email details will be published there once supplied by the school.",
  },
  {
    q: "Where can I find news and events?",
    a: "The News & Events page is updated by the school. Published items also appear on the home page.",
  },
  {
    q: "How do I report a problem with this website?",
    a: "Use the contact form and mention the page you were using. Please include as much detail as you can.",
  },
] as const;

/** Navigation structure for header and footer. */
export const nav = [
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/portals", label: "Portals" },
  { href: "/student-life", label: "Student Life" },
  { href: "/news", label: "News & Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

/** JSON-LD for SEO. Omitted fields stay out until the school supplies them. */
export function schoolJsonLd() {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "School",
    name: school.name,
    url: siteUrl,
  };

  if (school.motto) data.motto = school.motto;
  if (school.established) data.foundingDate = school.established;
  if (school.mission) data.description = school.mission;
  if (school.phones.length) data.telephone = school.phones[0].replace(/\s/g, "");
  if (school.email) data.email = school.email;
  if (school.hours) data.openingHours = school.hours;

  const hasAddress = Boolean(
    school.address.line1 || school.address.city || school.address.state,
  );
  if (hasAddress) {
    data.address = {
      "@type": "PostalAddress",
      ...(school.address.line1 ? { streetAddress: school.address.line1 } : {}),
      ...(school.address.city
        ? { addressLocality: school.address.city }
        : {}),
      ...(school.address.state ? { addressRegion: school.address.state } : {}),
      ...(school.address.country
        ? { addressCountry: school.address.country }
        : {}),
    };
  }

  const socials = Object.values(school.socials).filter(Boolean);
  if (socials.length) data.sameAs = socials;

  return data;
}
