/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      // Custom scrollbar utilities
      scrollbar: {
        thin: {
          'scrollbar-width': 'thin',
        },
      },
    },
  },
  plugins: [
    // Add scrollbar plugin for better scrollbar styling
    function({ addUtilities }) {
      addUtilities({
        '.scrollbar-thin': {
          'scrollbar-width': 'thin',
        },
        '.scrollbar-thumb-purple-500\\/20': {
          'scrollbar-color': 'rgba(168, 85, 247, 0.2) transparent',
        },
        '.scrollbar-track-transparent': {
          'scrollbar-track-color': 'transparent',
        },
        // Webkit scrollbar styles for better browser support
        '.scrollbar-thin::-webkit-scrollbar': {
          width: '6px',
        },
        '.scrollbar-thin::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '.scrollbar-thin::-webkit-scrollbar-thumb': {
          'background-color': 'rgba(168, 85, 247, 0.2)',
          'border-radius': '3px',
        },
        '.scrollbar-thin::-webkit-scrollbar-thumb:hover': {
          'background-color': 'rgba(168, 85, 247, 0.4)',
        },
      });
    },
  ],
}
