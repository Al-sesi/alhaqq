import type { Config } from "tailwindcss";

/**
 * Theme tokens are duplicated from src/config/school.ts so Tailwind can
 * generate the utility classes. To rebrand, change the hex values in BOTH
 * places (or run the "Sync theme" action in the admin dashboard).
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6e1a3d", // deep rose: headings, body text, primary buttons
          dark: "#4a0f26", // darkest rose: hero and page-header bands
          light: "#93315a",
        },
        secondary: {
          DEFAULT: "#f7c8d6", // the school's light pink
          dark: "#c24a70", // hover / emphasis on light backgrounds
          light: "#fce8ee", // blush surface: footer and soft panels
        },
        accent: {
          DEFAULT: "#b23a66", // rose accent: links, focus rings, small marks
          dark: "#8a2450",
          light: "#e9a3bc",
        },
        cream: "#fdf7f9", // barely-pink paper background
      },
      fontFamily: {
        heading: ["var(--font-poppins)", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        site: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
