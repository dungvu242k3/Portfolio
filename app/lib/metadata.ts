import type { MetaDescriptor } from 'react-router';
import { localizedPath, type Locale } from '../content/language';
import { defaultLocale } from './locale-paths';

declare const __PORTFOLIO_ORIGIN__: string | null;
const origin = __PORTFOLIO_ORIGIN__;

export function pageMetadata({ locale, path, title, description }: {
  locale: Locale; path: string; title: string; description: string;
}): MetaDescriptor[] {
  const meta: MetaDescriptor[] = [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:locale', content: locale === 'vi' ? 'vi_VN' : 'en_US' },
    { property: 'og:locale:alternate', content: locale === 'vi' ? 'en_US' : 'vi_VN' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
  if (!origin) return [...meta, { name: 'robots', content: 'noindex, nofollow' }];
  const url = (language: Locale) => `${origin}${localizedPath(language, path)}`;
  const card = path === '/' ? 'home' : path.split('/').pop();
  return [
    ...meta,
    { property: 'og:url', content: url(locale) },
    { property: 'og:image', content: `${origin}/images/og/${locale}-${card}.jpg` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: title },
    { tagName: 'link', rel: 'canonical', href: url(locale) },
    { tagName: 'link', rel: 'alternate', hrefLang: 'en', href: url('en') },
    { tagName: 'link', rel: 'alternate', hrefLang: 'vi', href: url('vi') },
    { tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: url(defaultLocale) },
  ];
}

export function notFoundMetadata(locale: Locale): MetaDescriptor[] {
  return [{ title: locale === 'vi' ? 'Không tìm thấy trang | Vũ Việt Dũng' : 'Page not found | Vu Viet Dung' },
    { name: 'robots', content: 'noindex, nofollow' }];
}
