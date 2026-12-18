/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F8F3ED',
          soft: '#FBF8F4',
          deep: '#F1E8DD',
        },
        blush: {
          soft: '#F9EAEE',
          DEFAULT: '#F3DCE2',
          deep: '#E9C4CF',
        },
        rose: {
          light: '#EBC9D2',
          DEFAULT: '#DDAEBB',
          deep: '#C68FA1',
        },
        champagne: {
          light: '#EADFCC',
          DEFAULT: '#D8C5A6',
          deep: '#BFA87F',
        },
        cocoa: {
          light: '#7A655A',
          DEFAULT: '#49372F',
          deep: '#33261F',
          ink: '#241A15',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.22em',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(40px, -30px) scale(1.08)' },
          '66%': { transform: 'translate(-30px, 20px) scale(0.95)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        wordIn: {
          '0%': { opacity: '0', transform: 'translateY(0.35em) rotateX(-50deg)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0) rotateX(0)', filter: 'blur(0)' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        fadeUp: 'fadeUp 0.7s ease-out both',
        blob: 'blob 18s ease-in-out infinite',
        float: 'float 8s ease-in-out infinite',
        wordIn: 'wordIn 0.6s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
