import { ProjectArt } from './project-art';
import { Link } from 'react-router';
import { copy, localizedPath, type Locale } from '../content/language';
import type { Project } from '../lib/content-types';
import { ExternalArrow } from './site-header';
import { portfolioProjects } from '../lib/project-content';

export function ProjectSummary({ project, locale }: { project: Project; locale: Locale }) {
  const t = copy[locale];
  const position = portfolioProjects.findIndex(item => item.slug === project.slug) + 1;
  return (
    <article className="project-row">
      <ProjectArt slug={project.slug} />
      <div className="project-copy">
        <p className="project-category"><span aria-hidden="true">{String(position).padStart(2, '0')}</span>{project.category}</p>
        <h3>
          <Link viewTransition to={localizedPath(locale, `/projects/${project.slug}`)}>
            {project.title}
          </Link>
        </h3>
        <p>{project.summary}</p>
        <p className="project-contribution"><strong>{t.contribution}</strong> {project.contribution[0]}</p>
        <p className="secondary stack">{project.stack.slice(0, 5).join(' · ')}</p>
        <span className="project-open" aria-hidden="true">
          {locale === 'vi' ? 'Xem chi tiết dự án' : 'Explore project'} <ExternalArrow />
        </span>
      </div>
    </article>
  );
}
