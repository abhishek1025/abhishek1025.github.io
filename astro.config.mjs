import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://abhishek1025.github.io',
  output: 'static',
  build: { format: 'file' },
  integrations: [react()],
  devToolbar: { enabled: false },
});
