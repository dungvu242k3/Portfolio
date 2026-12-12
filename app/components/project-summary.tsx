import { copy, localizedPath, type Locale } from '../content/language';
import type { Project } from '../lib/content-types';
import { ExternalArrow } from './site-header';

export function ProjectSummary({ project, locale }: { project: Project; locale: Locale }) {
  const t = copy[locale];
  const evidence = project.evidence[0];
  const sources = project.links.length
    ? project.links.map((link) => link.label).join(' · ')
    : evidence && t.evidenceTypes[evidence.kind];
  return (
    <article className="project-row">
      <div>
        <p className="secondary project-category">{project.category}</p>
        <h3>
          <a href={localizedPath(locale, `/projects/${project.slug}`)}>
            {project.title}<ExternalArrow />
          </a>
        </h3>
        <p className="secondary project-category">{project.role}</p>
      </div>
      <div>
        <p>{project.summary}</p>
        <p className="secondary stack">{project.stack.slice(0, 5).join(' · ')}</p>
        {sources && <p className="secondary stack">{sources}</p>}
      </div>
    </article>
  );
}
