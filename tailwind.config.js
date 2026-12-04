/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        sidebar: '#155B38',
        primary: '#168A4B',
        success: '#19A65A',
        'light-green': '#E9F6EE',
        surface: '#F1F5F2',
        ink: '#17251D',
        muted: '#78847D',
        line: '#E0E8E2',
        danger: '#D92F35',
      },
      boxShadow: {
        card: '0 2px 10px rgba(21, 91, 56, 0.05)',
        soft: '0 6px 20px rgba(21, 91, 56, 0.08)',
      },
    },
  },
  plugins: [],
};
