/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Supabase Storage (project ref is set in .env; add your host here after setup)
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async redirects() {
    // Add 301 redirects here if the new school is replacing an older site.
    // Example:
    // { source: "/old-contact-page", destination: "/contact", permanent: true },
    return [];
  },
};

export default nextConfig;
