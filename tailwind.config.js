/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f8',
          100: '#d8e1ef',
          200: '#b3c3de',
          300: '#849ec9',
          400: '#5578ad',
          500: '#365d94',
          600: '#274977',
          700: '#1B365D',
          800: '#162c4b',
          900: '#112239',
          950: '#0a1626',
        },
        teal: {
          50: '#eff8f9',
          100: '#d8eef0',
          200: '#b2dce0',
          300: '#84c3ca',
          400: '#55a3ae',
          500: '#3a8793',
          600: '#2C6E7F',
          700: '#265b69',
          800: '#224b56',
          900: '#1f3f48',
          950: '#10262c',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
