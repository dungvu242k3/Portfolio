import type { Locale } from './locale-paths.ts';

export const projectSlugs = [
  'customer-support-crm',
  'cf-chat',
  'cognitive-atelier',
  'multi-camera-tracking',
] as const;

export type ProjectSlug = (typeof projectSlugs)[number];
export type Track = 'Full Stack' | 'AI';

export type Profile = {
  name: string;
  role: string;
  location: string;
  portrait?: string;
  hometown: Record<Locale, string>;
  birthYear: number;
  summary: string;
  email: string;
  phone: string;
  cvPath: Record<Locale, string>;
  certificatePath: string;
  github: string;
  linkedin: string;
  education: { institution: string; degree: string; period: string };
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  start: string;
  end: string | 'Present';
  contributions: readonly string[];
  vi: { role: string; contributions: readonly string[] };
  projects?: readonly ProjectSlug[];
};

export const evidenceKinds = [
  'app-capture', 'design-artboard', 'interface-study', 'architecture', 'product-context',
] as const;

export type ProjectEvidence = {
  kind: (typeof evidenceKinds)[number];
  label: string;
  provenance: string;
} & (
  | { asset: string; width: number; height: number; href?: never }
  | { href: string; asset?: never }
);

export type Project = {
  slug: ProjectSlug;
  title: string;
  category: string;
  year: string;
  tracks: readonly Track[];
  summary: string;
  stack: readonly string[];
  features: readonly { title: string; description: string }[];
  links: readonly { label: string; url: string }[];
  evidence: readonly ProjectEvidence[];
  metrics?: readonly { value: string; source: string; context: string }[];
};

export const sceneVisibility = ['loading', 'ready', 'paused', 'poster', 'unavailable'] as const;
export const sceneMotionPreferences = ['system', 'user-paused'] as const;

export type SceneAsset = {
  model: { kind: 'glb'; path: string; source: string; license: string }
    | { kind: 'procedural'; description: string; source: string; license: string };
  poster: { path: string; alt: string; width: number; height: number };
  visibility: (typeof sceneVisibility)[number];
  motionPreference: (typeof sceneMotionPreferences)[number];
};

export type SiteConfig = {
  locale: Locale;
  origin?: string;
  scene?: SceneAsset;
};
