/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: {
            DEFAULT: '#0B3D4E',
            light: '#13586f',
            dark: '#01080d',
          },
          gold: {
            DEFAULT: '#C8963E',
            light: '#dea035',
            dark: '#a67728',
          },
          alabaster: {
            DEFAULT: '#F5F2EC',
            dark: '#e8e3d5',
          }
        }
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['var(--font-syne)', 'Syne', 'sans-serif'],
        arabic: ['var(--font-cairo)', 'Cairo', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
