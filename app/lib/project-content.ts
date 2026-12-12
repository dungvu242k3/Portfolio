import type { Project } from './content-types';
import { vietnameseProjects, type Locale } from '../content/language';
import { projects } from '../content/projects';

const order = ['customer-support-crm', 'cognitive-atelier', 'cf-chat', 'multi-camera-tracking'];
export const portfolioProjects = [...projects].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));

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
