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
        theme: {
          bg: '#1C1835',
          card: '#2D2750',
          cardLight: '#3B3363',
          cardDark: '#231E40',
          inner: '#201B3B',
          border: '#453D6E',
          muted: '#9E97C2',
          peach: {
            DEFAULT: '#F8C39B',
            light: '#FCE2CD',
            soft: '#FDEFE3',
            dark: '#E7A97D',
            text: '#221B3E',
          },
          accent: '#7B6CF6',
          teal: '#66E5B6',
          rose: '#F67B92',
        },
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        }
      }
    },
  },
  plugins: [],
};