export type Locale = 'en' | 'vi';
export const defaultLocale = 'vi' satisfies Locale;

export function languageOf(path: string): Locale {
  return /^\/(?:en|projects)(?:\/|$)/.test(path) ? 'en' : defaultLocale;
}

export function localizedPath(locale: Locale, path = '/') {
  const base = path.replace(/^\/(?:vi|en)(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  if (base === '/') return locale === 'vi' ? '/' : '/en';
  if (/^\/projects(?:\/|$)/.test(base)) return locale === 'vi' ? `/vi${base}` : base;
  return locale === 'en' ? `/en${base}` : base;
}
