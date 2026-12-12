import type { SiteConfig } from '../lib/content-types.ts';

export const site: SiteConfig = {
  locale: 'en',
  scene: {
    model: {
      kind: 'procedural',
      description: 'A desk, monitor, keyboard, lamp, plant and notebook built from Three.js geometry.',
      source: 'app/components/scene/hero-scene.client.tsx',
      license: 'Original geometry created for this portfolio.',
    },
    poster: {
      path: '/images/hero-poster.webp',
      alt: 'A night workspace with a code editor on the monitor.',
      width: 1032,
      height: 693,
    },
    visibility: 'poster',
    motionPreference: 'system',
  },
};
