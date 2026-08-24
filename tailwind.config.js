/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parakeet: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          900: '#14532d',
          dark: '#121318',
          card: '#1b1d24',
          border: '#2a2d38',
          accent: '#8b5cf6'
        }
      }
    },
  },
  plugins: [],
}
