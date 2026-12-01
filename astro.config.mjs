import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Полностью статический сайт: серверной части нет, форма — заглушка.
export default defineConfig({
  output: 'static',
  redirects: { '/': '/sk/' },
  i18n: {
    locales: ['sk', 'ru', 'en'],
    defaultLocale: 'sk',
    routing: { prefixDefaultLocale: true },
  },
  vite: { plugins: [tailwindcss()] },
});
