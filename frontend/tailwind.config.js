/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        govBlue: "#1351B4",
        govNavy: "#071D41",
        govGreen: "#168821",
        govYellow: "#FFCD07",
      },
      boxShadow: {
        wave: "0 10px 40px rgba(19, 81, 180, 0.18)",
      },
    },
  },
  plugins: [],
};
