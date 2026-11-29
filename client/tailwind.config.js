/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        farm: {
          50: '#f2f9f4',
          100: '#e1f2e5',
          200: '#c4e5cd',
          300: '#99d2aa',
          400: '#67b781',
          500: '#439b60',
          600: '#327c4b',
          700: '#2a633e',
          800: '#244f33',
          900: '#1e422c',
          950: '#0f2418',
        },
        earth: {
          50: '#fbf8f5',
          100: '#f5eee6',
          200: '#ead9c7',
          300: '#dbbfa0',
          400: '#ca9e75',
          500: '#be8554',
          600: '#b07047',
          700: '#92583c',
          800: '#774836',
          900: '#613c2f',
          950: '#341f17',
        }
      }
    },
  },
  plugins: [],
}
