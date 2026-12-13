/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Design tokens (Chunk 10). Components use these instead of one-off values.
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#0F172A', // headings and body text
        muted: '#475569', // secondary text (7.5:1 on white)
        surface: { DEFAULT: '#FFFFFF', alt: '#F8FAFC', dark: '#0B1120' },
        line: '#E2E8F0', // borders and dividers
        success: '#0D9488', // in stock, sent, added
        danger: '#DC2626',
        brandBlue: '#2563eb', // Primary Trusted Blue
        brandDark: '#1e3a8a', // Deep Navy for Text/Footer
        brandLight: '#eff6ff', // Very light blue for backgrounds
        brandAccent: '#06b6d4', // Cyan for highlights
      },
      borderRadius: {
        control: '8px', // inputs, chips, buttons
        card: '12px', // cards, sheets
      },
      transitionDuration: { fast: '150ms', base: '250ms', slow: '400ms' },
      boxShadow: {
        rest: '0 1px 2px 0 rgba(15, 23, 42, 0.06)', // rows, chips
        raised: '0 4px 16px -4px rgba(15, 23, 42, 0.12)', // cards
        overlay: '0 16px 48px -12px rgba(15, 23, 42, 0.28)', // drawers, sheets, dialogs
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'soft-lg': '0 10px 40px -3px rgba(0, 0, 0, 0.08)',
        'glow': '0 0 15px rgba(37, 99, 235, 0.3)',
      },
      spacing: {
        '128': '32rem',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        'fade-in-up-delay': 'fadeInUp 0.8s ease-out 0.2s forwards',
        'float': 'float 6s ease-in-out infinite',
        'zoom-slow': 'zoomSlow 20s linear infinite alternate',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'marquee': 'marquee 40s linear infinite',
        // Brand strip: the row holds two copies of the logos, so it moves by half its width and loops.
        'strip': 'strip 70s linear infinite',
        'marquee-reverse': 'marqueeReverse 40s linear infinite',
        'slide-in-right': 'slideInRight 0.3s ease-out forwards',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        zoomSlow: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.1)' },
        },
        strip: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(calc(-50% - 0.5rem))' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        marqueeReverse: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}