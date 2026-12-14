import { ProjectArt } from './project-art';
import { Link } from 'react-router';
import { copy, localizedPath, type Locale } from '../content/language';
import type { Project } from '../lib/content-types';
import { ExternalArrow } from './site-header';
import { projectEnvironments, SectionBackground } from './scene/section-background';

export function ProjectSummary({ project, locale }: { project: Project; locale: Locale }) {
  const t = copy[locale];
  return (
    <article className="project-row">
      <SectionBackground scene={projectEnvironments[project.slug]} />
      <ProjectArt slug={project.slug} locale={locale} />
      <div className="project-copy">
        <p className="project-category">{project.category}</p>
        <h3>
          <Link viewTransition to={localizedPath(locale, `/projects/${project.slug}`)}>
            {project.title}
          </Link>
        </h3>
        <p>{project.summary}</p>
        <p className="project-contribution"><strong>{t.contribution}</strong> {project.contribution[0]}</p>
        <ul className="project-stack" aria-label={t.stackLabel}>
          {project.stack.slice(0, 5).map(technology => <li key={technology}>{technology}</li>)}
        </ul>
        <span className="project-open" aria-hidden="true">
          {locale === 'vi' ? 'Xem chi tiết dự án' : 'Explore project'} <ExternalArrow />
        </span>
      </div>
    </article>
  );
}
