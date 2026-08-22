/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'app-bg': '#F5F5F7',
        'glass-white': 'rgba(255, 255, 255, 0.65)',
        'primary-blue': '#0071e3',
        'text-main': '#1D1D1F',
        'text-sub': '#86868B',
      },
      fontFamily: {
        sans: ['"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 30px rgba(0,0,0,0.04)',
        'float': '0 12px 24px rgba(0,113,227,0.1)',
      },
    },
  },
  plugins: [],
}