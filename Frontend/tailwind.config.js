/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');
const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{html,ts,scss}', './src/index.html'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        'on-background': 'var(--color-on-background)',
        surface: 'var(--color-surface)',
        'surface-dim': 'var(--color-surface-dim)',
        'surface-bright': 'var(--color-surface-bright)',
        'surface-container-lowest': 'var(--color-surface-container-lowest)',
        'surface-container-low': 'var(--color-surface-container-low)',
        'surface-container': 'var(--color-surface-container)',
        'surface-container-high': 'var(--color-surface-container-high)',
        'surface-container-highest': 'var(--color-surface-container-highest)',
        'surface-variant': 'var(--color-surface-variant)',
        'on-surface': 'var(--color-on-surface)',
        'on-surface-variant': 'var(--color-on-surface-variant)',
        divider: 'var(--color-divider)',
        primary: 'var(--color-primary)',
        'on-primary': 'var(--color-on-primary)',
        accent: 'var(--color-accent)',
        'on-accent': 'var(--color-on-accent)',
        success: 'var(--color-success)',
        error: 'var(--color-error)',
        warning: 'var(--color-warning)',
        info: 'var(--color-info)',
      },
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        display: ['Manrope', ...defaultTheme.fontFamily.sans],
      },
      fontSize: {
        'display-lg': ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
        'headline-lg': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'headline-md': ['1.125rem', { lineHeight: '1.5rem', fontWeight: '600' }],
        body: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '500' }],
        caption: ['0.75rem', { lineHeight: '1rem', fontWeight: '400' }],
        small: ['0.625rem', { lineHeight: '0.875rem', fontWeight: '400' }],
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        xxl: '1.5rem',
        'global': '12px',
        full: '9999px',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      boxShadow: {
        DEFAULT: '0 4px 20px rgba(0, 0, 0, 0.08)',
        dark: '0 4px 12px rgba(0, 0, 0, 0.4)',
        overlay: '0 8px 30px rgba(0, 0, 0, 0.12)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(0.25rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(0.5rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite linear',
        'fade-in': 'fade-in 0.3s ease-out forwards',
        'slide-up': 'slide-up 0.4s ease-out forwards',
      },
      zIndex: {
        dropdown: '10',
        sticky: '20',
        fixed: '30',
        modal: '40',
        popover: '50',
        tooltip: '60',
        notification: '70',
      },
      opacity: {
        0: '0',
        25: '0.25',
        50: '0.5',
        75: '0.75',
        85: '0.85',
        90: '0.9',
        95: '0.95',
        100: '1',
      },
    },
  },
  plugins: [
    plugin(function ({ addComponents, addUtilities }) {
      addComponents({
        '.btn-primary': {
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          fontWeight: '500',
          padding: '0.5rem 1rem',
          borderRadius: '9999px',
          transition: 'opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '.btn-secondary': {
          backgroundColor: 'var(--color-surface-container)',
          color: 'var(--color-on-surface)',
          fontWeight: '500',
          padding: '0.5rem 1rem',
          borderRadius: '0.5rem',
          transition: 'opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '.input-field': {
          width: '100%',
          padding: '1rem',
          backgroundColor: 'var(--color-surface)',
          borderWidth: '1px',
          borderColor: 'var(--color-divider)',
          borderRadius: '0.75rem',
        },
        '.card': {
          backgroundColor: 'var(--color-surface)',
          borderWidth: '1px',
          borderColor: 'var(--color-divider)',
          borderRadius: '1rem',
        },
      });
      addUtilities({
        '.text-balance': { textWrap: 'balance' },
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
      });
    }),
  ],
};
