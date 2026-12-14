import type { ProjectSlug } from '../../lib/content-types';
import type { ChapterKind } from './chapter-stage';
import './section-background.css';

type Scene = ChapterKind | ProjectSlug | `${ProjectSlug}-detail`;

const artwork: Record<Scene, string> = {
  projects: 'project-hangar',
  experience: 'career-viaduct',
  skills: 'skill-orbit',
  about: 'about-garden',
  contact: 'contact-beacon',
  'customer-support-crm': 'crm-station',
  'cognitive-atelier': 'atelier-book',
  'cf-chat': 'chat-flight',
  'multi-camera-tracking': 'camera-arcade',
  'customer-support-crm-detail': 'crm-archive',
  'cognitive-atelier-detail': 'atelier-canopy',
  'cf-chat-detail': 'chat-relay',
  'multi-camera-tracking-detail': 'camera-junction',
};

export function SectionBackground({ scene }: { scene: Scene }) {
  const path = `/images/environments/${artwork[scene]}`;
  return (
    <span className="section-background" data-environment={scene} aria-hidden="true">
      <picture>
        <source media="(max-width: 48rem)" srcSet={`${path}.compact.webp`} />
        <img src={`${path}.webp`} alt="" loading="lazy" fetchPriority="low" decoding="async" />
      </picture>
    </span>
  );
}
