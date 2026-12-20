/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ember: {
          900: "#1f1308",
          700: "#6a3412",
          500: "#d97706"
        },
        mint: {
          500: "#10b981"
        },
        slateblue: {
          900: "#0f172a",
          700: "#1e293b"
        }
      }
    }
  },
  plugins: []
};
