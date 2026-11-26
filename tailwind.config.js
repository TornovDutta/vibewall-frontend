/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      colors: {
        vw: {
          bg: 'rgb(var(--vw-bg) / <alpha-value>)',
          surface: 'rgb(var(--vw-surface) / <alpha-value>)',
          card: 'rgb(var(--vw-card) / <alpha-value>)',
          border: 'rgb(var(--vw-border) / <alpha-value>)',
          muted: 'rgb(var(--vw-muted) / <alpha-value>)',
          text: 'rgb(var(--vw-text) / <alpha-value>)',
          textMuted: 'rgb(var(--vw-textMuted) / <alpha-value>)',
        },
      },
      backgroundImage: {
        'gradient-vw': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'spring-in': 'springIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'floatSlow 6s ease-in-out infinite',
        'float-delayed': 'floatSlow 7.5s ease-in-out 1.5s infinite',
        'aurora': 'auroraMove 18s ease-in-out infinite alternate',
        'shimmer': 'shimmer 1.8s linear infinite',
        'pop': 'popBounce 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'pulse-slow': 'pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient-x': 'gradientX 6s ease infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        springIn: {
          from: { opacity: '0', transform: 'translateY(12px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        auroraMove: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(24px, -18px) scale(1.06)' },
          '100%': { transform: 'translate(-18px, 16px) scale(0.96)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        popBounce: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.22)' },
          '100%': { transform: 'scale(1)' },
        },
        gradientX: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
    },
  },
  plugins: [],
};
