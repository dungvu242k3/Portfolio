import type { Project } from './content-types';
import { vietnameseProjects, type Locale } from '../content/language';

export function projectContent(project: Project, locale: Locale): Project {
  if (locale === 'en') return project;

  const translated = vietnameseProjects[project.slug];
  return {
    ...project,
    ...translated,
    links: project.links.map((link) => ({
      ...link,
      label: link.label === 'Live Demo' ? 'Xem bản chạy' : link.label,
    })),
    evidence: project.evidence.map((item, index) => ({
      ...item,
      label: translated.evidence[index] ?? item.label,
    })),
  };
}
