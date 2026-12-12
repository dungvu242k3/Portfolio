import type { Locale } from '../content/language';
import type { ProjectSlug } from '../lib/content-types';

export const projectCovers = {
  'customer-support-crm': {
    src: '/images/projects/crm-headset-illustrated.compact.webp',
    label: { vi: 'Ảnh minh họa AI', en: 'AI illustration' },
  },
  'cognitive-atelier': {
    src: '/images/projects/cognitive-roadmap.compact.webp',
    label: { vi: 'Ảnh giao diện ứng dụng', en: 'App screenshot' },
  },
  'cf-chat': {
    src: '/images/projects/cf-chat-inbox-design.compact.webp',
    label: { vi: 'Bản thiết kế', en: 'Design reference' },
  },
  'multi-camera-tracking': {
    src: '/images/projects/tracking-camera-illustrated.compact.webp',
    label: { vi: 'Ảnh minh họa AI', en: 'AI illustration' },
  },
} satisfies Record<ProjectSlug, { src: string; label: Record<Locale, string> }>;

export function ProjectArt({ slug, locale, priority = false }: {
  slug: ProjectSlug;
  locale: Locale;
  priority?: boolean;
}) {
  const { src, label } = projectCovers[slug];
  return (
    <figure className={`project-art art-${slug}`} style={{ viewTransitionName: `cover-${slug}` }}>
      <img src={src} alt="" loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'low'} decoding="async" />
      <figcaption>{label[locale]}</figcaption>
    </figure>
  );
}
