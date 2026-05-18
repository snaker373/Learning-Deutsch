import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      /* ----------------------------- Colors ----------------------------- */
      colors: {
        /* Warm parchment / ink palette */
        paper: {
          50:  "#FBF8F3",
          100: "#F5EFE6",
          200: "#EDE4D3",
          300: "#DCCDB1",
          400: "#BFAE8C",
          500: "#9C8B69"
        },
        ink: {
          50:  "#F5F5F4",
          100: "#E7E5E4",
          200: "#D6D3D1",
          300: "#A8A29E",
          400: "#78716C",
          500: "#57534E",
          600: "#44403C",
          700: "#292524",
          800: "#1C1B1A",
          900: "#0E0D0C",
          950: "#080706"
        },
        /* Accent: warm marigold — used sparingly */
        marigold: {
          50:  "#FEF7EC",
          100: "#FCEACB",
          200: "#F8D08F",
          300: "#F2B450",
          400: "#E89826",
          500: "#D97E0F",
          600: "#B8620B",
          700: "#92480C",
          800: "#763A11",
          900: "#5F3013"
        },
        /* Secondary accent: deep teal */
        teal: {
          50:  "#F0FBF8",
          100: "#CFF1E6",
          200: "#9FE2CD",
          300: "#5FCBA9",
          400: "#2EAA85",
          500: "#0F8862",
          600: "#0F6B4F",
          700: "#0F5642",
          800: "#0F4536",
          900: "#0E392D"
        },
        /* Semantic */
        rust:    "#B8410E",  /* errors, low-key */
        moss:    "#3F6B2F",  /* success */
        sand:    "#C2A86F",  /* mild warning */
        /* CEFR level palette — earthy, not rainbow */
        level: {
          a1: "#3F6B2F",
          a2: "#0F8862",
          b1: "#1F6BAA",
          b2: "#5848A8",
          c1: "#9C3D8F",
          c2: "#B8410E"
        }
      },

      /* ----------------------------- Typography ----------------------------- */
      fontFamily: {
        sans:    ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif:   ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
        display: ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
        mono:    ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      letterSpacing: {
        widest: "0.18em"
      },

      /* ----------------------------- Shape ----------------------------- */
      borderRadius: {
        sm:  "4px",
        md:  "6px",
        lg:  "10px",
        xl:  "14px",
        "2xl": "20px",
        "3xl": "28px"
      },

      /* ----------------------------- Backgrounds ----------------------------- */
      backgroundImage: {
        "noise":
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
        "marigold-fade":
          "linear-gradient(180deg, rgba(217,126,15,0) 0%, rgba(217,126,15,0.08) 100%)"
      },
      backgroundSize: {
        noise: "120px 120px"
      },

      /* ----------------------------- Shadow & glow ----------------------------- */
      boxShadow: {
        soft:        "0 1px 2px rgba(28,27,26,0.06), 0 4px 16px rgba(28,27,26,0.05)",
        lift:        "0 2px 4px rgba(28,27,26,0.08), 0 12px 32px rgba(28,27,26,0.10)",
        crisp:       "0 0 0 1px rgba(28,27,26,0.08), 0 2px 6px rgba(28,27,26,0.06)",
        "crisp-dark":"0 0 0 1px rgba(255,255,255,0.06), 0 2px 6px rgba(0,0,0,0.4)",
        ink:         "0 1px 0 0 rgba(28,27,26,0.04)",
        glow:        "0 0 0 4px rgba(217,126,15,0.15)"
      },

      /* ----------------------------- Motion ----------------------------- */
      keyframes: {
        "fade-in":     { "0%": { opacity: "0" },                       "100%": { opacity: "1" } },
        "fade-in-up":  { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "rise":        { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "scale-in":    { "0%": { opacity: "0", transform: "scale(0.97)" },      "100%": { opacity: "1", transform: "scale(1)" } },
        "shimmer":     { "0%": { backgroundPosition: "-200% 0" },               "100%": { backgroundPosition: "200% 0" } },
        "blink":       { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0" } },
        "underline":   { "0%": { transform: "scaleX(0)" }, "100%": { transform: "scaleX(1)" } }
      },
      animation: {
        "fade-in":    "fade-in 0.4s ease-out",
        "fade-in-up": "fade-in-up 0.5s ease-out",
        "rise":       "rise 0.6s cubic-bezier(0.2,0.8,0.2,1)",
        "scale-in":   "scale-in 0.2s ease-out",
        "shimmer":    "shimmer 2.5s linear infinite",
        "blink":      "blink 1s step-end infinite",
        "underline":  "underline 0.3s ease-out"
      }
    }
  },
  plugins: []
};

export default config;
