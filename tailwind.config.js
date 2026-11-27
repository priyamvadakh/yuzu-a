/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mirrors ../yuzu-tokens.css, generated from the yuzu-sdk Figma library. yuzu-950 is the only extra.
        yuzu: { 25: '#faf7f4', 50: '#fff7db', 75: '#fff3c4', 100: '#fde9a9', 200: '#fbd86f', 300: '#fcd34d', 400: '#f6c453', 500: '#f59e0b', 600: '#d4a030', 700: '#a87820', 800: '#7a5510', 900: '#4c1515', 950: '#2a0a0a' },
        amber: { 25: '#f5ede7', 50: '#f4e9e1', 100: '#f0e0d4', 700: '#601919', 800: '#4c1515' },
        stem: { 25: '#f9fefb', 50: '#dcfce7', 100: '#bbf7d0', 200: '#4ade80', 300: '#16c964', 400: '#00ad5e', 500: '#008a4a', 600: '#007a42', 700: '#005c30' },
        neutral: { 0: '#ffffff', 50: '#fafafa', 100: '#f5f5f5', 200: '#eeeeee', 300: '#e0e0e0', 400: '#bdbdbd', 500: '#9e9e9e', 600: '#757575', 700: '#616161', 800: '#424242', 900: '#212121' },
        red: { 50: '#fef2f2', 300: '#fca5a5', 500: '#ef4444', 700: '#b91c1c' },
        blue: { 50: '#eff6ff', 100: '#e0e6f4', 300: '#93c5fd', 500: '#3b82f6', 700: '#1d4ed8' },
        purple: { 50: '#f5f3ff', 300: '#c4b5fd', 500: '#8b5cf6', 700: '#6d28d9' },
        coral: { 50: '#fff1ee', 300: '#fca58c', 400: '#ff8562', 500: '#f4522a', 700: '#c2360e' },
        teal: { 50: '#f0fdfa', 300: '#5eead4', 500: '#14b8a6', 700: '#0f766e' },
        yellow: { 25: '#fffde8', 50: '#fff9c0', 100: '#fff380', 200: '#ffe940', 300: '#f5d000', 400: '#e6c000', 500: '#c9a800', 600: '#a88c00', 700: '#7a6500', 800: '#4d3f00', 900: '#261f00' },
        lemon: { 25: '#fefff0', 50: '#faffd6', 100: '#f5ffad', 200: '#eeff70', 300: '#e2f52a', 400: '#ccdf00', 500: '#aaba00', 600: '#889400', 700: '#656e00', 800: '#424800', 900: '#212400' },
        brand: {
          bg: '#ffffff',             // color/bg/surface
          paper: '#ffffff',
          warm: '#f5ede7',           // amber-25
          text: '#212121',           // color/text/primary
          'text-secondary': '#757575', // color/text/secondary
          'text-tertiary': '#616161',  // neutral-700
          'text-disabled': '#e0e0e0',  // color/text/disabled
          border: '#eeeeee',         // color/border/default
          hover: '#f5f5f5',          // color/action/ghost/bg-hover
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        slideIn: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        demoIn: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
        },
      },
      animation: {
        'slide-in': 'slideIn 0.2s ease-out',
        'confetti-fall': 'confettiFall 3s linear forwards',
      },
      boxShadow: {
        sm: '0 1px 2px -1px #f5f5f5, 0 1px 3px 0 #f5f5f5',
        md: '0 2px 4px -2px #0a0d120f, 0 4px 6px -1px #0a0d121a',
        button: '0 4px 7.8px -1px #f5f5f5, 0 0 3px -2px #f5f5f5',
      },
    },
  },
  plugins: [],
}
