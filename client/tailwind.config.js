/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBF7EE",
        "paper-2": "#F3EEE2",
        card: "#FFFDF8",
        ink: "#2B2A33",
        pencil: "#6B6673",
        rule: "#E4DCCB",
        leaf: "#3E7B3A",
        butter: "#FFE38F",
        mint: "#CDEFD9",
        blossom: "#F9C9D6",
        lilac: "#DCCFF0",
        sky: "#BFE3F2",
        "rose-ink": "#B4415E",
      },
      fontFamily: {
        hand: ["Caveat", "cursive"],
        sans: ["Nunito", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
