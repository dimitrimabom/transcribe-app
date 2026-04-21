/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'IBM Plex Mono'", "monospace"],
        sans: ["'DM Sans'", "sans-serif"],
        display: ["'Bebas Neue'", "cursive"],
      },
      colors: {
        ink: {
          DEFAULT: "#0a0a0f",
          soft: "#12121a",
          muted: "#1e1e2e",
        },
        acid: {
          DEFAULT: "#c8ff00",
          dim: "#a0cc00",
          glow: "#d4ff3380",
        },
        slate: {
          faint: "#2a2a3a",
          mid: "#4a4a6a",
          light: "#8888aa",
        },
        signal: {
          red: "#ff4455",
          amber: "#ffaa00",
          green: "#00dd88",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "waveform": "waveform 1.2s ease-in-out infinite",
        "scan": "scan 2s linear infinite",
        "fade-up": "fadeUp 0.4s ease-out forwards",
      },
      keyframes: {
        waveform: {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
