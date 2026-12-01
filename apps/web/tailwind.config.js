/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        emerald: {
          DEFAULT: '#10B981',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
        },
        accent: {
          DEFAULT: '#0EA5E9',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
        },
        dark: {
          bg: '#0B0D12',
          surface: '#12151C',
          card: '#161A23',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        light: {
          bg: '#F4F6FA',
          surface: '#FFFFFF',
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glow: '0 8px 24px -6px rgba(37, 99, 235, 0.28)',
        'glow-emerald': '0 8px 24px -6px rgba(16, 185, 129, 0.25)',
        glass: '0 4px 20px -2px rgba(15, 23, 42, 0.06)',
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.08) 0%, transparent 65%)',
        'grid-pattern': 'radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
