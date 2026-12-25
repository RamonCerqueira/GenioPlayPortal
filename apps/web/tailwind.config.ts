import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#09090b',
        panel: '#121216',
        surface: '#16161b'
      }
    }
  },
  plugins: []
};

export default config;
