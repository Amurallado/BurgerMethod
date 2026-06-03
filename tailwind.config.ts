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
        bun: {
          50: '#f5ecde',
          100: '#f0e4c8',
          300: '#e8d89a',
          DEFAULT: '#e5cb7a',
          600: '#d9bb5a',
          800: '#c49840',
          900: '#8b6f2a',
        },
        lettuce: {
          50: '#e8f7d9',
          100: '#cef0a8',
          300: '#7bdc44',
          DEFAULT: '#32c704',
          600: '#29a503',
          800: '#1d7a02',
          900: '#125002',
        },
        tomato: {
          50: '#fde6e0',
          100: '#fac4b8',
          300: '#f47060',
          DEFAULT: '#ec3521',
          600: '#d43019',
          800: '#a1210f',
          900: '#6b1609',
        },
        meat: {
          50: '#f5e8e8',
          100: '#e8caca',
          300: '#b85c5c',
          DEFAULT: '#450101',
          700: '#3a0101',
          900: '#2a0000',
        },
        "text-primary": "var(--color-text-primary)",
        "text-secondary": "var(--color-text-secondary)",
        "bg-primary": "var(--color-bg-primary)",
        "bg-secondary": "var(--color-bg-secondary)",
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
