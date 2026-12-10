import type { Config } from "tailwindcss";

/**
 * DESIGN SYSTEM Ruby Assur' — « Pétrole ».
 *
 * Bleu pétrole profond (confiance, profondeur), blanc porcelaine (lecture), vert sauge (accents, douceur),
 * graphite (texte). Le rubis n'existe plus que dans le logo.
 * Titres : Fraunces (éditorial, axe optique) — Texte : Geist — Données réglementaires : Geist Mono.
 *
 * Les anciens noms (night, stone, ruby, brass, champagne, ivory, navy, gold, off…) restent définis et pointent
 * vers cette palette : pages légales, portail et Avent héritent du style sans modification.
 * « ruby » désigne désormais la couleur d'action de l'interface (pétrole), pas la pierre.
 */
const night = { DEFAULT: "#143D4A", 950: "#081D24", 900: "#0C2A33", 800: "#143D4A", 700: "#1D4E5D", 600: "#2C6170", 500: "#4A7B88" };
const stone = { DEFAULT: "#EEF2EE", deep: "#E0E8E2", soft: "#F5F7F3" };
const ruby = { DEFAULT: "#143D4A", deep: "#0C2A33", ink: "#4B7766", light: "#ADC4B8", glow: "#C9DBD0" };
const brass = { DEFAULT: "#ADC4B8", light: "#D5E2D9", deep: "#4B7766" };

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    screens: { xs: "480px", sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    extend: {
      colors: {
        night,
        stone,
        ruby: { ...ruby, navy: night.DEFAULT, ink: ruby.ink, glacier: brass.light, frost: stone.DEFAULT, sand: stone.deep, gold: brass.DEFAULT, line: "#DCE3DE" },
        brass,
        paper: "#FAF9F7",
        garnet: "#C8143C",
        sage: { DEFAULT: "#ADC4B8", deep: "#4B7766", soft: "#E0E8E2" },
        graphite: "#14161A",
        ink: { DEFAULT: "#14161A", soft: "#38424A", muted: "#56616A", faint: "#66717A" },
        line: { DEFAULT: "#DCE3DE", cool: "#E4EAE5", dark: "rgb(255 255 255 / 0.12)" },
        // États (portail) : toujours accompagnés d'un libellé et d'une icône
        ok: { DEFAULT: "#1E7A4C", soft: "#E3F2EA" },
        warn: { DEFAULT: "#8A5A00", soft: "#FBF0D6" },
        danger: { DEFAULT: "#B3261E", soft: "#FBE6E4" },
        info: { DEFAULT: "#1F4E99", soft: "#E4ECF8" },

        // ── alias historiques (pages non redessinées, portail, Avent) ──
        ivory: stone,
        champagne: { DEFAULT: brass.DEFAULT, light: brass.light, deep: ruby.DEFAULT, ink: ruby.ink },
        navy: { DEFAULT: night.DEFAULT, deep: night[800], accent: night[700], light: night[600] },
        gold: { DEFAULT: brass.DEFAULT, light: brass.light, muted: "#ADC4B833", ink: ruby.ink },
        off: { white: stone.DEFAULT, gray: "#DCE3DE" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // titres fluides : de 320 px à 1920 px sans rupture
        "display-3xl": ["clamp(3.4rem, 1.4rem + 10vw, 11rem)", { lineHeight: "0.86", letterSpacing: "-0.045em" }],
        "display-2xl": ["clamp(2.75rem, 1.2rem + 7vw, 7rem)", { lineHeight: "0.92", letterSpacing: "-0.04em" }],
        "display-xl": ["clamp(2.5rem, 1.6rem + 4.4vw, 5.25rem)", { lineHeight: "0.95", letterSpacing: "-0.035em" }],
        "display-lg": ["clamp(2.1rem, 1.5rem + 2.8vw, 3.75rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "display-md": ["clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem)", { lineHeight: "1.05", letterSpacing: "-0.025em" }],
        "display-sm": ["clamp(1.4rem, 1.2rem + 0.9vw, 1.9rem)", { lineHeight: "1.12", letterSpacing: "-0.02em" }],
        lead: ["clamp(1.06rem, 1rem + 0.3vw, 1.25rem)", { lineHeight: "1.65" }],
      },
      spacing: { section: "clamp(4.5rem, 3rem + 6vw, 9rem)", gutter: "clamp(1.25rem, 0.6rem + 2.4vw, 2.5rem)" },
      maxWidth: { page: "78rem", prose: "40rem" },
      borderRadius: { sm: "0.375rem", md: "0.625rem", lg: "1rem", xl: "1.5rem", "2xl": "2rem" },
      boxShadow: {
        hairline: "0 0 0 1px rgb(10 34 42 / 0.08)",
        card: "0 1px 2px rgb(10 34 42 / 0.05), 0 0 0 1px rgb(10 34 42 / 0.07)",
        lift: "0 24px 48px -24px rgb(10 34 42 / 0.35), 0 2px 6px -2px rgb(10 34 42 / 0.08)",
        elevated: "0 24px 48px -24px rgb(10 34 42 / 0.35)",
        soft: "0 18px 40px -18px rgb(10 34 42 / 0.2)",
        gem: "0 10px 30px -6px rgb(20 61 74 / 0.45)",
        glow: "0 0 0 1px rgb(173 196 184 / 0.18), 0 40px 90px -40px rgb(0 0 0 / 0.7)",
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
