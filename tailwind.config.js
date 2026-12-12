/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#eef5ef', 100: '#d6e8d9', 200: '#acd1b3', 300: '#7db38a', 400: '#4f9263',
          500: '#2f7547', 600: '#225e38', 700: '#1b4a2e', 800: '#153a25', 900: '#0f2a1b', 950: '#081a10',
        },
        lime: {
          50: '#f8fde8', 100: '#effacb', 200: '#def59d', 300: '#c8ec65', 400: '#b0de38', 500: '#92c41a',
          600: '#729c11', 700: '#567712', 800: '#465e15', 900: '#3b5016',
        },
        cream: { 50: '#fffdf7', 100: '#fbf7ec', 200: '#f5eedb', 300: '#ece1c4', 400: '#dfcfa6' },
        earth: {
          50: '#faf5f0', 100: '#f1e6d9', 200: '#e2cbb1', 300: '#cfa881', 400: '#bb8558', 500: '#a86b3e',
          600: '#8f5533', 700: '#73422b', 800: '#5e3727', 900: '#4f2f23',
        },
        clay: { 400: '#d98a5f', 500: '#c96d42', 600: '#ad5633' },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(21,58,37,.04), 0 4px 16px -4px rgba(21,58,37,.08)',
        lift: '0 2px 4px rgba(21,58,37,.05), 0 18px 40px -12px rgba(21,58,37,.22)',
        glow: '0 0 0 4px rgba(176,222,56,.25)',
      },
      borderRadius: { '4xl': '2rem' },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(10px)' }, '100%': { opacity: 1, transform: 'none' } },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'scale-in': { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'none' } },
        sway: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.3)' }, '100%': { transform: 'scale(1)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'slide-in': { '0%': { opacity: 0, transform: 'translateX(-12px)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .3s ease both',
        'scale-in': 'scale-in .25s cubic-bezier(.2,.7,.2,1) both',
        sway: 'sway 6s ease-in-out infinite',
        pop: 'pop .35s ease',
        shimmer: 'shimmer 1.6s infinite',
        'slide-in': 'slide-in .35s ease both',
      },
    },
  },
  plugins: [],
};
