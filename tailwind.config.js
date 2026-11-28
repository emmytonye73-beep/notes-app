/** @type {import('tailwindcss').Config} */
const c = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: c('paper'),
        raised: c('raised'),
        ink: c('ink'),
        soft: c('soft'),
        faint: c('faint'),
        line: c('line'),
        hl: c('hl'),
        danger: c('danger'),
      },
      fontFamily: {
        display: ['ui-serif', '"Iowan Old Style"', '"Palatino Linotype"', 'Palatino', 'Georgia', 'serif'],
      },
      keyframes: {
        'sheet-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(.985)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'sheet-in': 'sheet-in .18s ease-out',
        'fade-in': 'fade-in .15s ease-out',
        'toast-in': 'toast-in .18s ease-out',
      },
    },
  },
  plugins: [],
}