import { projectSlugs } from './content-types.ts';
import { localizedPath, type Locale } from './locale-paths.ts';

const locales: Locale[] = ['vi', 'en'];

export const publicPaths = locales.flatMap((locale) => [
  localizedPath(locale),
  ...projectSlugs.map((slug) => localizedPath(locale, `/projects/${slug}`)),
]);
