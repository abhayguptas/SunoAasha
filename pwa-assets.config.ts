import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: {
      sizes: [512],
      padding: 0.3,
      resizeOptions: { background: '#0F766E' },
    },
    apple: {
      sizes: [180],
      padding: 0.12,
      resizeOptions: { background: '#0F766E' },
    },
  },
  images: ['public/favicon.svg'],
});
