/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#080c14",
        surface: "#0d1421",
        "surface-2": "#111827",
        "surface-3": "#1a2332",
        border: "#1e2d42",
        "border-bright": "#2a3f5e",
        primary: "#00d4ff",
        "primary-dim": "#0891b2",
        accent: "#7c3aed",
        "accent-bright": "#a855f7",
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
        critical: "#ff2d55",
        severe: "#dc143c",
        "text-primary": "#f0f6ff",
        "text-secondary": "#94a3b8",
        "text-muted": "#4b5563",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "cyber-grid": "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)",
        "glow-primary": "radial-gradient(ellipse at center, rgba(0,212,255,0.15) 0%, transparent 70%)",
      },
      backgroundSize: {
        "cyber-grid": "40px 40px",
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "slide-up": "slideUp 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
        "scan-line": "scanLine 3s linear infinite",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(0,212,255,0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(0,212,255,0.6)" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scanLine: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
      boxShadow: {
        "glow-sm": "0 0 10px rgba(0,212,255,0.2)",
        "glow-md": "0 0 20px rgba(0,212,255,0.3)",
        "glow-lg": "0 0 40px rgba(0,212,255,0.4)",
        "glow-critical": "0 0 20px rgba(255,45,85,0.4)",
        "glow-warning": "0 0 20px rgba(245,158,11,0.4)",
        "card": "0 4px 24px rgba(0,0,0,0.5)",
        "card-hover": "0 8px 40px rgba(0,0,0,0.7)",
      },
    },
  },
  plugins: [],
};
