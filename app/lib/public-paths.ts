import { projectSlugs } from './content-types.ts';

export const publicPaths = ['', '/vi'].flatMap((base) => [
  base || '/',
  ...projectSlugs.map((slug) => `${base}/projects/${slug}`),
]);
