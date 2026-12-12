import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { getSiteOrigin } from './app/lib/site-origin.ts';

export default defineConfig({
  define: { __PORTFOLIO_ORIGIN__: JSON.stringify(getSiteOrigin(process.env.PUBLIC_SITE_URL, process.env.VERCEL_ENV) ?? null) },
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), reactRouter()],
});
