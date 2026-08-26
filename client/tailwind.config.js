/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0f172a',      // Slate 900
        darkCard: '#1e293b',    // Slate 800
        darkBorder: '#334155',  // Slate 700
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a4ff',
          500: '#6366f1', // Indigo 500
          600: '#4f46e5', // Indigo 600
          700: '#4338ca', // Indigo 700
          800: '#3730a3', // Indigo 800
          900: '#312e81', // Indigo 900
        }
      }
    },
  },
  plugins: [],
}
