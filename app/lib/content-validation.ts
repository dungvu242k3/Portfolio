import {
  evidenceKinds,
  projectSlugs,
  sceneMotionPreferences,
  sceneVisibility,
} from './content-types.ts';
import type { Profile, Project, SiteConfig } from './content-types.ts';
import { getSiteOrigin } from './site-origin.ts';

export type ValidationMode = 'preview' | 'release';

export function isPublicAssetPath(value: string) {
  return /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_][a-z0-9_.-]*$/i.test(value);
}

function httpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

type ValidationOptions = {
  mode: ValidationMode;
  assetExists: (path: string) => boolean;
};

export function validateContent(
  profile: Profile,
  projects: readonly Project[],
  site: SiteConfig,
  { mode, assetExists }: ValidationOptions,
) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const pending = mode === 'release' ? errors : warnings;

  function checkAsset(value: string, label: string) {
    if (!isPublicAssetPath(value) || !assetExists(value)) {
      errors.push(`${label}: expected an existing path under public/.`);
    }
  }

  if (profile.name !== 'Vu Viet Dung') errors.push('Profile.name must match the CV.');
  if (!profile.role.includes('AI Engineer') || !profile.role.includes('Full Stack Developer')) {
    errors.push('Profile.role must name both AI Engineer and Full Stack Developer.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    errors.push('Profile.email must be a valid email address.');
  }
  if (profile.portrait) {
    checkAsset(profile.portrait.src, 'Profile.portrait.src');
    checkAsset(profile.portrait.mobile, 'Profile.portrait.mobile');
  }
  if (profile.cvPath.vi === profile.cvPath.en) {
    errors.push('Vietnamese and English CVs must use separate files.');
  }
  for (const locale of ['vi', 'en'] as const) {
    const path = profile.cvPath[locale];
    if (!path.toLowerCase().endsWith('.pdf')) errors.push(`Profile.cvPath.${locale} must point to a PDF.`);
    checkAsset(path, `Profile.cvPath.${locale}`);
  }
  for (const link of [profile.github, profile.linkedin]) {
    if (!httpsUrl(link)) errors.push('Profile links must use HTTPS.');
  }

  const slugs = new Set(projects.map((project) => project.slug));
  if (projects.length !== projectSlugs.length || slugs.size !== projectSlugs.length
    || projectSlugs.some((slug) => !slugs.has(slug))) {
    errors.push('Projects must contain each of the four agreed slugs exactly once.');
  }
  for (const project of projects) {
    if (!project.summary.trim() || !project.features.length ||
        project.features.some(item => !item.title.trim() || !item.description.trim())) {
      errors.push(`${project.slug}: describe the product and its features.`);
    }
    for (const { label, url } of project.links) {
      if (!label.trim() || !httpsUrl(url)) errors.push(`${project.slug}: use a named HTTPS link.`);
    }
    if (project.slug === 'customer-support-crm') {
      if (project.links.length || project.evidence.length) {
        errors.push('The internal CRM must not expose project links or attachments.');
      }
    } else if (!project.evidence.length) {
      pending.push(`${project.slug}: add evidence for release.`);
    }
    for (const item of project.evidence) {
      if (!evidenceKinds.includes(item.kind) || !item.label.trim() || !item.provenance.trim()) {
        errors.push(`${project.slug}: evidence needs a kind, label and source.`);
      }
      if (!item.asset && !item.href) errors.push(`${project.slug}: evidence needs an asset or link.`);
      if (item.asset) {
        checkAsset(item.asset, `${project.slug} evidence`);
        if (![item.width, item.height].every((size) => Number.isInteger(size) && size > 0)) {
          errors.push(`${project.slug}: evidence image needs positive dimensions.`);
        }
      }
      if (item.href && !httpsUrl(item.href)) errors.push(`${project.slug}: evidence link must use HTTPS.`);
    }
    for (const metric of project.metrics ?? []) {
      if (!metric.value.trim() || !metric.source.trim() || !metric.context.trim()) {
        errors.push(`${project.slug}: a published metric needs a value, source and measurement context.`);
      }
    }
  }

  if (!site.origin) {
    pending.push('Set PUBLIC_SITE_URL to the actual production HTTPS origin for release.');
  } else if (!getSiteOrigin(site.origin)) {
    errors.push('SiteConfig.origin must be an HTTPS origin with a valid public hostname.');
  }

  const { scene } = site;
  if (!scene) {
    pending.push('Record the hero model and poster when the 3D scene is prepared.');
  } else {
    if (!scene.model.source.trim() || !scene.model.license.trim()) {
      errors.push('Scene model needs a source and license.');
    }
    if (scene.model.kind === 'glb') {
      if (!scene.model.path.endsWith('.glb')) errors.push('Scene model must point to a GLB.');
      checkAsset(scene.model.path, 'Scene model');
    } else if (!scene.model.description.trim()) {
      errors.push('Procedural scene model needs a description.');
    }
    checkAsset(scene.poster.path, 'Scene poster');
    if (!scene.poster.alt.trim() || ![scene.poster.width, scene.poster.height].every(
      (size) => Number.isInteger(size) && size > 0,
    )) {
      errors.push('Scene poster needs alt text and positive integer dimensions.');
    }
    if (!sceneVisibility.includes(scene.visibility) || !sceneMotionPreferences.includes(scene.motionPreference)) {
      errors.push('Scene visibility and motion preference must match the documented states.');
    }
  }

  return { errors, warnings };
}
