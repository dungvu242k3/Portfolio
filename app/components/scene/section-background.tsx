import type { ProjectSlug } from '../../lib/content-types';
import type { ChapterKind } from './chapter-stage';
import './section-background.css';

export const projectEnvironments = {
  'customer-support-crm': 'contact',
  'cognitive-atelier': 'experience',
  'cf-chat': 'about',
  'multi-camera-tracking': 'skills',
} satisfies Record<ProjectSlug, ChapterKind>;

export function SectionBackground({ scene }: { scene: ChapterKind }) {
  const path = `/images/environments/${scene}`;
  return (
    <span className="section-background" data-environment={scene} aria-hidden="true">
      <picture>
        <source media="(max-width: 48rem)" srcSet={`${path}.compact.webp`} />
        <img src={`${path}.webp`} alt="" loading="lazy" fetchPriority="low" decoding="async" />
      </picture>
    </span>
  );
}
