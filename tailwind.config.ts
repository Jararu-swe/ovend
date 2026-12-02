import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      gridTemplateColumns: {
        '13': 'repeat(13, minmax(0, 1fr))',
      },
      colors: {
        blue: {
          400: '#2589FE',
          500: '#0070F3',
          600: '#2F6FEB',
        },
        parchment: {
          DEFAULT: '#FAF8F4',
          soft: '#F3EFE6',
          deep: '#EAE3D5',
        },
        ink: {
          DEFAULT: '#141917',
          muted: '#5C6460',
          subtle: '#8A918D',
        },
        stone: {
          line: '#E6E0D4',
        },
        heritage: {
          DEFAULT: '#0E6B47',
          light: '#E7F3ED',
          dark: '#094D33',
        },
        adire: {
          DEFAULT: '#183153',
          deep: '#0F223D',
          light: '#EBF0F7',
        },
      },
    },
    keyframes: {
      shimmer: {
        '100%': {
          transform: 'translateX(100%)',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    function({ addUtilities }: any) {
      addUtilities({
        '.scrollbar-hide': {
          /* IE and Edge */
          '-ms-overflow-style': 'none',
          /* Firefox */
          'scrollbar-width': 'none',
          /* Safari and Chrome */
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        }
      })
    }
  ],
};
export default config;
