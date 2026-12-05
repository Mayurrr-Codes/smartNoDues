/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        burgundy: {
          50: '#FFF9F7',
          100: '#F5E9ED',
          200: '#EADCE2',
          300: '#DFB9C7',
          400: '#C9829B',
          500: '#9E4B6C',
          600: '#7B294B',
          700: '#5B1835',
          800: '#461128',
          900: '#320B1C',
          950: '#1F0611',
        },
        brand: {
          50: '#FFF9F7',
          100: '#F5E9ED',
          200: '#EADCE2',
          400: '#C9829B',
          500: '#7B294B',
          600: '#5B1835',
          700: '#461128',
        },
        ink: {
          DEFAULT: '#29232A',
          secondary: '#81747C',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(91, 24, 53, 0.06), 0 1px 3px rgba(41, 35, 42, 0.04)',
        elevated: '0 12px 32px -8px rgba(91, 24, 53, 0.12), 0 4px 12px -4px rgba(41, 35, 42, 0.06)',
        glow: '0 0 0 3px rgba(91, 24, 53, 0.14)',
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
