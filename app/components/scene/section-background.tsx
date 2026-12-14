import type { ProjectSlug } from '../../lib/content-types';
import type { ChapterKind } from './chapter-stage';
import { Painting } from './painting';
import './section-background.css';

type Scene = ChapterKind | 'about' | 'projects' | 'experience' | 'skills' | ProjectSlug | `${ProjectSlug}-detail`;

export const artwork = {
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
} as const satisfies Record<Scene, string>;

export type Artwork = (typeof artwork)[Scene] | 'hanoi-twilight';

export function SectionBackground({ scene }: { scene: Scene }) {
  return (
    <span className="section-background" data-environment={scene} aria-hidden="true">
      <span className="scene-window">
        <Painting name={artwork[scene]} />
      </span>
    </span>
  );
}
