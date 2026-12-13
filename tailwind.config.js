/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        doom: '#0a5b30',     // hijau Latveria
        marvel: '#E62429',   // merah Marvel-ish (aura Iron Man)
        obsidian: '#08080A',
      },
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
