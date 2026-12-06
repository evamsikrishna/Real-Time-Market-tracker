/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#07090e',
        surface: {
          DEFAULT: 'rgba(18, 24, 38, 0.75)',
          hover: 'rgba(28, 38, 60, 0.85)',
          solid: '#101726',
        },
        border: 'rgba(255, 255, 255, 0.08)',
        primary: {
          DEFAULT: '#38bdf8',
          hover: '#0ea5e9',
          glow: 'rgba(56, 189, 248, 0.25)',
        },
        gold: {
          DEFAULT: '#fbbf24',
          glow: 'rgba(251, 191, 36, 0.25)',
        },
        silver: '#cbd5e1',
        trend: {
          up: '#10b981',
          'up-bg': 'rgba(16, 185, 129, 0.12)',
          down: '#f43f5e',
          'down-bg': 'rgba(244, 63, 94, 0.12)',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow-primary': '0 0 25px rgba(56, 189, 248, 0.35)',
        'glow-gold': '0 0 25px rgba(251, 191, 36, 0.35)',
        'glow-emerald': '0 0 25px rgba(16, 185, 129, 0.35)',
      },
    },
  },
  plugins: [],
}
