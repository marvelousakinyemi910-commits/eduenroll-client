/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#14532D",
          50: "#EAF6EE",
          100: "#D2EBDA",
          400: "#2F7D4F",
          600: "#1B6636",
          700: "#14532D",
          900: "#0B3A1F",
        },
        mint: {
          DEFAULT: "#DCFCE7",
          50: "#F3FEF7",
        },
        emerald: {
          DEFAULT: "#10B981",
        },
        ink: "#1F2937",
        mist: "#F8FAFC",
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(11,58,31,0.04), 0 8px 24px -8px rgba(11,58,31,0.10)",
        card: "0 1px 3px rgba(11,58,31,0.06), 0 20px 40px -24px rgba(11,58,31,0.18)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      backgroundImage: {
        "seat-gradient": "linear-gradient(90deg, #10B981 0%, #14532D 100%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
