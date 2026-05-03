/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        muted: '#6B7280',
        paper: '#F8FAFC',
        line: '#E5E7EB',
      },
    },
  },
  plugins: [],
};
