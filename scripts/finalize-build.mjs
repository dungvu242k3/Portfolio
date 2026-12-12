import { readFile, rm, writeFile } from 'node:fs/promises';
import { publicPaths } from '../app/lib/public-paths.ts';
import { getSiteOrigin } from '../app/lib/site-origin.ts';

for (const directory of ['build/client', 'build/client/vi']) {
  const markup = await readFile(`${directory}/404/index.html`, 'utf8');
  // A missing URL can match a different route from the prebuilt error page.
  // The static error document uses native links and does not need hydration.
  const html = markup.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/gi, '');
  await writeFile(`${directory}/404.html`, html, 'utf8');
}
console.log('Static 404 document generated.');

const origin = getSiteOrigin(process.env.PUBLIC_SITE_URL, process.env.VERCEL_ENV);
if (origin) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`;
  await writeFile('build/client/sitemap.xml', xml);
  await writeFile('build/client/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  console.log('Production sitemap and robots.txt generated.');
} else {
  if (process.env.VERCEL_ENV === 'production' || (process.env.PUBLIC_SITE_URL && !process.env.VERCEL_ENV)) {
    throw new Error('Set PUBLIC_SITE_URL to a valid production HTTPS origin.');
  }
  await rm('build/client/sitemap.xml', { force: true });
  await writeFile('build/client/robots.txt', 'User-agent: *\nDisallow: /\n');
  console.log('Preview is noindex; sitemap withheld until a production origin is configured.');
}
