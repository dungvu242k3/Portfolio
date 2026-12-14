import { copy, type Locale } from '../content/language';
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

export function ProjectArt({ slug, locale, priority = false, fullImage }: {
  slug: ProjectSlug;
  locale: Locale;
  priority?: boolean;
  fullImage?: string;
}) {
  const { src, label } = projectCovers[slug];
  const image = <img src={src} alt="" loading={priority ? 'eager' : 'lazy'}
    fetchPriority={priority ? 'high' : 'low'} decoding="async" />;
  return (
    <figure className={`project-art art-${slug}`} style={{ viewTransitionName: `cover-${slug}` }}>
      {fullImage ? (
        <a href={fullImage} target="_blank" rel="noopener noreferrer" aria-label={copy[locale].fullImage}>
          {image}
        </a>
      ) : image}
      <figcaption>{label[locale]}</figcaption>
    </figure>
  );
}
