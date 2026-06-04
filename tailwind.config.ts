import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#D0BB95",
          darker: "#a89574",
        },
        background: {
          light: "#f7f7f6",
          dark: "#1d1a15",
        },
        surface: {
          light: "#ffffff",
          dark: "#2a2721",
        },
        border: {
          light: "#e5e7eb",
          dark: "#3e382e",
        },
        text: {
          light: "#bab1a1",
          muted: "#9ca3af",
        }
      },
      fontFamily: {
        display: ["var(--font-epilogue)", "sans-serif"],
        sans: ["var(--font-epilogue)", "sans-serif"],
      },
      borderRadius: {
        "DEFAULT": "0.5rem",
        "lg": "0.75rem",
        "xl": "1rem",
        "full": "9999px"
      },
    },
  },
  plugins: [],
};
export default config;
