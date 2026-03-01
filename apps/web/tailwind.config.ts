import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        success: "#22c55e",
        warning: "#f59e0b",
        error: "#ef4444",
        xp: "#f59e0b",
        streak: "#f97316",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "xp-pop": "xp-pop 0.5s ease-out forwards",
        "streak-glow": "streak-glow 2s ease-in-out infinite",
      },
      keyframes: {
        "xp-pop": {
          "0%": { transform: "scale(0.5)", opacity: "0" },
          "70%": { transform: "scale(1.2)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "streak-glow": {
          "0%, 100%": { boxShadow: "0 0 5px #f97316" },
          "50%": { boxShadow: "0 0 20px #f97316" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
