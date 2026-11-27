import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: {
      sizes: [512],
      padding: 0.3,
      resizeOptions: { background: '#5E3AD9' },
    },
    apple: {
      sizes: [180],
      padding: 0.12,
      resizeOptions: { background: '#5E3AD9' },
    },
  },
  images: ['public/favicon.svg'],
});
