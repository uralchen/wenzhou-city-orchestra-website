import type { Config } from 'tailwindcss'

export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#202321',
        paper: '#F5F3EE',
        surface: '#FFFEFB',
        brass: {
          DEFAULT: '#A68A5B',
          dark: '#8A7249',
        },
        muted: '#747872',
        border: '#E2DFD7',
        navy: {
          DEFAULT: '#263B50',
          soft: '#3A5268',
        },
        brand: {
          DEFAULT: '#202321',
          accent: '#A68A5B',
        },
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '4px',
        md: '4px',
        lg: '6px',
        xl: '8px',
        '2xl': '8px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(32, 35, 33, 0.06)',
        panel: '0 8px 24px rgba(32, 35, 33, 0.06)',
      },
      fontFamily: {
        sans: [
          'var(--font-sans)',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'Noto Sans SC',
          'system-ui',
          'sans-serif',
        ],
        serif: [
          'var(--font-serif)',
          'Songti SC',
          'STSong',
          'Noto Serif SC',
          'Georgia',
          'serif',
        ],
      },
      maxWidth: {
        content: '72rem',
      },
    },
  },
  plugins: [],
} satisfies Config
