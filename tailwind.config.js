/** @type {import('tailwindcss').Config} */
// Les couleurs sont lues depuis des variables CSS (app/globals.css) : une même classe s'adapte au mode clair ou sombre.
const c = (nom) => `rgb(var(--c-${nom}) / <alpha-value>)`;

module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: c("ink"),
        "ink-soft": c("ink-soft"),
        "ink-faint": c("ink-faint"),
        paper: c("paper"),
        "paper-deep": c("paper-deep"),
        "paper-raised": c("paper-raised"),
        line: c("line"),
        "line-strong": c("line-strong"),
        "on-accent": c("on-accent"),
        populaires: { DEFAULT: c("populaires"), bg: c("populaires-bg") },
        moyennes: { DEFAULT: c("moyennes"), bg: c("moyennes-bg") },
        aisees: { DEFAULT: c("aisees"), bg: c("aisees-bg") },
        retraites: { DEFAULT: c("retraites"), bg: c("retraites-bg") },
        positif: c("positif"),
        negatif: c("negatif"),
        "accent-bleu": { DEFAULT: c("accent-bleu"), soft: c("accent-bleu-soft") },
        "accent-rouge": c("accent-rouge"),
      },
      boxShadow: {
        xs: "0 1px 2px rgba(var(--c-shadow) / 0.05)",
        card: "0 1px 2px rgba(var(--c-shadow) / 0.04), 0 8px 24px -8px rgba(var(--c-shadow) / 0.10)",
        elevated: "0 2px 4px rgba(var(--c-shadow) / 0.05), 0 18px 40px -12px rgba(var(--c-shadow) / 0.18)",
        premium: "0 4px 8px rgba(var(--c-shadow) / 0.05), 0 30px 60px -20px rgba(var(--c-shadow) / 0.22)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: { DEFAULT: "3px" },
    },
  },
  plugins: [],
};
