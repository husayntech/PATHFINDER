/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        royal: {
          DEFAULT: '#1A117A',
          50: '#EFEDFA',
          100: '#DCD8F3',
          200: '#BAB3E7',
          300: '#948AD9',
          400: '#6E62C7',
          500: '#4C3EB2',
          600: '#352B95',
          700: '#1A117A',
          750: '#22188C',
          800: '#140D5E',
          900: '#0E0942',
        },
        academic: {
          DEFAULT: '#2373AC',
          50: '#EDF5FA',
          100: '#D6E8F4',
          200: '#A9CFE9',
          300: '#74B1DA',
          400: '#4893C6',
          500: '#2373AC',
          600: '#1C5D8D',
          700: '#16496F',
          800: '#103653',
          900: '#0B2438',
        },
        ink: '#19182B',
        mist: '#F7F8FC',
        porcelain: '#F3F1FB',
        softgrey: '#E9EBF3',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 24px 60px -24px rgba(0, 0, 0, 0.55)',
        card: '0 12px 32px -16px rgba(0, 0, 0, 0.45)',
        float: '0 30px 80px -30px rgba(0, 0, 0, 0.65)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 1s ease-out both',
        float: 'float 6s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
        'spin-slow': 'spin-slow 26s linear infinite',
      },
    },
  },
  plugins: [],
}
