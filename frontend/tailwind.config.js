/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        wedding: {
          gold: "#d4af37",
          "soft-pink": "#f5e6e0",
          dark: "#2d3436",
          light: "#f8f9fa",
        },
      },
      fontFamily: {
        sans: ["Segoe UI", "Tahoma", "Geneva", "Verdana", "sans-serif"],
      },
      boxShadow: {
        wedding: "0 10px 30px rgba(212, 175, 55, 0.15)",
      },
    },
  },
  plugins: [],
};
