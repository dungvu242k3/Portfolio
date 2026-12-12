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
      path: '/images/hero-poster-twilight.webp',
      alt: 'An illustrated workspace with a monitor and a desk lamp at dusk.',
      width: 1032,
      height: 693,
    },
    visibility: 'poster',
    motionPreference: 'system',
  },
};
