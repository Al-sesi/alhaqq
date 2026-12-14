import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { school, schoolJsonLd, siteUrl } from "@/config/school";
import { getSettings } from "@/lib/settings";
import { getAnnouncements } from "@/lib/data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { NoticeBars } from "@/components/NoticeBars";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const siteDescription = `The official website of ${school.name} — admissions, academic life, news, events and contact information.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${school.name} — School Website`,
    template: `%s | ${school.name}`,
  },
  description: siteDescription,
  keywords: [
    "school website",
    "school admissions",
    "school news and events",
    "school gallery",
    "school contact",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: school.name,
    title: `${school.name} — School Website`,
    description: siteDescription,
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: `${school.name} website`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${school.name} — School Website`,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#6e1a3d",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  const announcements = await getAnnouncements();
  const flashes = announcements.map((a) => a.message).filter(Boolean);

  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolJsonLd()) }}
        />
        <SiteHeader phones={settings.phones} />
        <NoticeBars settings={settings} flashes={flashes} />
        <main id="main">{children}</main>
        <SiteFooter settings={settings} />
        <WhatsAppFloat settings={settings} />
      </body>
    </html>
  );
}
