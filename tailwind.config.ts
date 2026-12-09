import type { Config } from "tailwindcss";

/**
 * DESIGN SYSTEM Ruby Assur' — v2 « La clé de voûte ».
 *
 * Nuit (la confiance, le sérieux) · Pierre (la chaleur, l'abri) · Rubis (la clé de voûte : un seul signal, rare)
 * · Laiton (filets fins sur fond nuit uniquement).
 * Titres : Newsreader (serif éditoriale à tailles optiques) — Interface : Schibsted Grotesk.
 *
 * Les anciens noms (champagne, ivory, navy, gold, off, ruby.*) restent définis et pointent vers la
 * nouvelle palette : les pages légales, le portail et l'Avent héritent du nouveau style sans modification.
 */
const night = { DEFAULT: "#0B1830", 950: "#060E1E", 900: "#0B1830", 800: "#11223F", 700: "#1A3152", 600: "#284466", 500: "#3B5A80" };
const stone = { DEFAULT: "#F3EEE5", deep: "#E8E0D1", soft: "#F8F5EF" };
const ruby = { DEFAULT: "#A11D33", deep: "#7D1426", ink: "#8E1A2E", light: "#E58B99", glow: "#F2B8C1" };
const brass = { DEFAULT: "#C8A96E", light: "#E4D2AA", deep: "#8A6B33" };

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    screens: { xs: "480px", sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    extend: {
      colors: {
        night,
        stone,
        ruby: { ...ruby, navy: night.DEFAULT, ink: ruby.ink, glacier: brass.light, frost: stone.DEFAULT, sand: stone.deep, gold: brass.DEFAULT, line: "#E2D9C8" },
        brass,
        paper: "#FBF9F5",
        ink: { DEFAULT: "#141C2B", soft: "#343F52", muted: "#566175", faint: "#5C6679" },
        line: { DEFAULT: "#E2D9C8", cool: "#DDE3EC", dark: "rgb(255 255 255 / 0.12)" },
        // États (portail) : toujours accompagnés d'un libellé et d'une icône
        ok: { DEFAULT: "#1E7A4C", soft: "#E3F2EA" },
        warn: { DEFAULT: "#8A5A00", soft: "#FBF0D6" },
        danger: { DEFAULT: "#B3261E", soft: "#FBE6E4" },
        info: { DEFAULT: "#1F4E99", soft: "#E4ECF8" },

        // ── alias historiques (pages non redessinées, portail, Avent) ──
        ivory: stone,
        champagne: { DEFAULT: brass.DEFAULT, light: brass.light, deep: ruby.DEFAULT, ink: ruby.ink },
        navy: { DEFAULT: night.DEFAULT, deep: night[800], accent: night[700], light: night[600] },
        gold: { DEFAULT: brass.DEFAULT, light: brass.light, muted: "#C8A96E33", ink: ruby.ink },
        off: { white: stone.DEFAULT, gray: "#E2D9C8" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // titres fluides : de 320 px à 1920 px sans rupture
        "display-2xl": ["clamp(2.75rem, 1.2rem + 7vw, 7rem)", { lineHeight: "0.96", letterSpacing: "-0.03em" }],
        "display-xl": ["clamp(2.5rem, 1.6rem + 4.4vw, 5.25rem)", { lineHeight: "1", letterSpacing: "-0.025em" }],
        "display-lg": ["clamp(2.1rem, 1.5rem + 2.8vw, 3.75rem)", { lineHeight: "1.04", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem)", { lineHeight: "1.1", letterSpacing: "-0.015em" }],
        "display-sm": ["clamp(1.4rem, 1.2rem + 0.9vw, 1.9rem)", { lineHeight: "1.18", letterSpacing: "-0.01em" }],
        lead: ["clamp(1.06rem, 1rem + 0.3vw, 1.25rem)", { lineHeight: "1.65" }],
      },
      spacing: { section: "clamp(4.5rem, 3rem + 6vw, 9rem)", gutter: "clamp(1.25rem, 0.6rem + 2.4vw, 2.5rem)" },
      maxWidth: { page: "78rem", prose: "40rem" },
      borderRadius: { sm: "0.375rem", md: "0.625rem", lg: "1rem", xl: "1.5rem", "2xl": "2rem" },
      boxShadow: {
        hairline: "0 0 0 1px rgb(11 24 48 / 0.08)",
        card: "0 1px 2px rgb(11 24 48 / 0.05), 0 0 0 1px rgb(11 24 48 / 0.07)",
        lift: "0 24px 48px -24px rgb(11 24 48 / 0.35), 0 2px 6px -2px rgb(11 24 48 / 0.08)",
        elevated: "0 24px 48px -24px rgb(11 24 48 / 0.35)",
        soft: "0 18px 40px -18px rgb(11 24 48 / 0.2)",
        gem: "0 10px 30px -6px rgb(161 29 51 / 0.55)",
      },
      transitionTimingFunction: { out: "cubic-bezier(0.23, 1, 0.32, 1)", drawer: "cubic-bezier(0.32, 0.72, 0, 1)" },
      animation: {
        scroll: "scroll 60s linear infinite",
        fade: "fade 0.4s cubic-bezier(0.23, 1, 0.32, 1) both",
        "fade-up": "fade-up 0.5s cubic-bezier(0.23, 1, 0.32, 1) both",
        "menu-in": "menu-in 0.2s cubic-bezier(0.23, 1, 0.32, 1) both",
        "sheet-in": "sheet-in 0.42s cubic-bezier(0.32, 0.72, 0, 1) both",
        "scroll-up": "scroll-up 18s linear infinite",
        "scroll-down": "scroll-down 18s linear infinite",
      },
      keyframes: {
        scroll: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        fade: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "fade-up": { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "menu-in": { "0%": { opacity: "0", transform: "translateY(-6px) scale(0.98)" }, "100%": { opacity: "1", transform: "translateY(0) scale(1)" } },
        "sheet-in": { "0%": { transform: "translateY(100%)" }, "100%": { transform: "translateY(0)" } },
        "scroll-up": { "0%": { transform: "translateY(0)" }, "100%": { transform: "translateY(-50%)" } },
        "scroll-down": { "0%": { transform: "translateY(-50%)" }, "100%": { transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};
export default config;
