/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#080F20',
        navy: '#111B30',
        coral: '#FF513F',
        ember: '#FF805F',
        alabaster: '#F5F5F5',
        slateMuted: '#AAB2C0'
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'sans-serif']
      }
    }
  },
  plugins: []
};
