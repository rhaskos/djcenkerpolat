import type { Config } from 'tailwindcss';

// Colors and fonts resolve to CSS variables that are written at runtime
// from the database-backed brand settings (see src/lib/theme.ts).
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--c-black) / <alpha-value>)',
        charcoal: 'rgb(var(--c-charcoal) / <alpha-value>)',
        graphite: 'rgb(var(--c-graphite) / <alpha-value>)',
        bone: 'rgb(var(--c-offwhite) / <alpha-value>)',
        silver: 'rgb(var(--c-silver) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
      },
      fontFamily: {
        display: ['var(--f-display)', 'sans-serif'],
        body: ['var(--f-body)', 'sans-serif'],
        mono: ['var(--f-mono)', 'monospace'],
      },
      fontSize: {
        hero: ['var(--fs-hero)', { lineHeight: '0.86' }],
        h2: ['var(--fs-h2)', { lineHeight: '0.9' }],
        base: ['var(--fs-body)', { lineHeight: '1.7' }],
      },
      letterSpacing: { label: '0.26em' },
    },
  },
  plugins: [],
};

export default config;
