import type { Config } from "tailwindcss";

/*
  `withMT()` from @material-tailwind/react used to wrap this config, but no
  Material Tailwind component is imported anywhere in the project, so it only
  extended the theme for components that do not exist.
*/
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /*
          Named tokens for the palette that was previously repeated as raw hex
          throughout the components and stylesheets. Values are the originals,
          so this is a rename rather than a visual change:
            brand-700  was #23336A   (navy: nav bar, headings, controls)
            sky-veil   was #e0e9f1e0 (page gradient, top)
            sky-mist   was #b3d1ec   (page gradient, middle)
        */
        brand: {
          950: "#0c1530",
          900: "#161F40",
          700: "#23336A",
          500: "#3b4e8f",
        },
        sky: {
          veil: "#eef6fb",
          mist: "#cfe4f5",
          deep: "#172b5e",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      fontFamily: {
        // Fed by next/font in app/layout.tsx. These used to name remote
        // stylesheet families directly, so a blocked CDN silently dropped the
        // site to Arial.
        sans: ["var(--font-source-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        Kalpurush: ["Kalpurush", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
