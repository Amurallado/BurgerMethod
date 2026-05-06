import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "ghost-white": "#f2f2f4",
        "near-black": "#0f1012",
        "future-purple": "#8b5cf6",
        "midnight-ink": "#0f1012",
      },
      spacing: {
        "128": "128px",
      },
      borderRadius: {
        "sm": "8px",
        "pill": "32px",
        "card": "64px",
      },
    },
  },
  plugins: [],
};
export default config;
