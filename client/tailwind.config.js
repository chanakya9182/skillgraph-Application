/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d5e0ff',
          300: '#b2c7ff',
          400: '#84a2ff',
          500: '#5676fc',
          600: '#3c55f4',
          700: '#2b3de0',
          800: '#2631b8',
          900: '#232b92',
          950: '#151957',
        }
      }
    },
  },
  plugins: [],
}
