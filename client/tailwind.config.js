/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  darkMode: "class", // ✅ already correct

  theme: {
    extend: {
      colors: {
        primary: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },

        // ── Brand / Text tokens ──
        "neutral-primary":        "#0f172a",
        "neutral-secondary-soft": "#1e293b",
        heading:                  "#ffffff",
        body:                     "#94a3b8",
        "fg-brand":               "#3b82f6",

        // ── Light mode surface tokens ──
        light: {
          bg:       "#f1f5f9", // page background
          surface:  "#ffffff", // cards, panels
          border:   "#e2e8f0", // dividers
          text:     "#0f172a", // primary text
          muted:    "#64748b", // secondary text
          faint:    "#94a3b8", // placeholder / hint
        },

        // ── Dark mode surface tokens ──
        dark: {
          bg:       "#0f172a", // page background
          surface:  "#1e293b", // cards, panels
          surface2: "#273549", // nested cards
          border:   "#334155", // dividers
          text:     "#f1f5f9", // primary text
          muted:    "#94a3b8", // secondary text
          faint:    "#475569", // placeholder / hint
        },
      },

      fontFamily: {
        body: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Roboto",
        ],
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
        ],
      },

      // ── Smooth theme transition on every element ──
      transitionProperty: {
        theme: "color, background-color, border-color, box-shadow",
      },
      transitionDuration: {
        theme: "300ms",
      },
    },
  },

  plugins: [],
};