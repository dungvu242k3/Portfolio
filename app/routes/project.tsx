import { ProjectArt } from '../components/project-art';
import { Link, useLocation, useParams, type MetaFunction } from 'react-router';
import { ArrowLeft } from '@phosphor-icons/react/ArrowLeft';
import { copy, languageOf, localizedPath } from '../content/language';
import { projects } from '../content/projects';
import { portfolioProjects, projectContent } from '../lib/project-content';
import { notFoundMetadata, pageMetadata } from '../lib/metadata';
import { ExternalArrow, SiteMenu } from '../components/site-header';
import { ProjectEvidence } from '../components/project-evidence';
import { projectEnvironments, SectionBackground } from '../components/scene/section-background';
import './project.css';
import NotFound from './not-found';

export const meta: MetaFunction = ({ location, params }) => {
  const locale = languageOf(location.pathname);
  const original = projects.find((project) => project.slug === params.slug);
  if (!original) return notFoundMetadata(locale);
  const project = projectContent(original, locale);
  return pageMetadata({ locale, path: `/projects/${original.slug}`, title: `${project.title} | ${copy[locale].name}`, description: project.summary });
};

export default function ProjectPage() {
  const { slug } = useParams();
  const locale = languageOf(useLocation().pathname);
  const t = copy[locale];
  const original = projects.find((project) => project.slug === slug);
  if (!original) return <NotFound />;
  const project = projectContent(original, locale);

  return (
    <>
      <SiteMenu />
      <main id="main" className="site-frame detail-page" tabIndex={-1}>
        <SectionBackground scene={projectEnvironments[original.slug]} />
        <Link viewTransition className="text-action" to={`${localizedPath(locale)}#projects`}>
          <ArrowLeft size={18} aria-hidden="true" />{t.back}
        </Link>
        <nav className="project-tabs" aria-label={locale === 'vi' ? 'Chuyển dự án' : 'Switch project'}>
          {portfolioProjects.map(item => (
            <Link viewTransition key={item.slug} to={localizedPath(locale, '/projects/' + item.slug)}
              aria-current={item.slug === slug ? 'page' : undefined}>
              {projectContent(item, locale).title}
              {item.slug === slug && <span className="tab-line" aria-hidden="true" />}
            </Link>
          ))}
        </nav>
        <div className="detail-intro">
        <header className="detail-header">
          <p className="secondary">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="detail-lede">{project.summary}</p>
          <dl className="project-facts">
            <div><dt>{t.roleLabel}</dt><dd>{project.role}</dd></div>
            <div><dt>{t.statusLabel}</dt><dd>{project.status}</dd></div>
          </dl>
          <div className="case-actions">
            <a className="action" href="#contribution">{t.contributionLink}</a>
            {project.links.map((link) => (
              <a key={link.url} className="text-action" href={link.url}>{link.label}<ExternalArrow /></a>
            ))}
            <a className="text-action" href="#evidence">{t.evidence}</a>
          </div>
        </header>
        <ProjectArt slug={original.slug} locale={locale} priority />
        </div>
        <div className="case-grid">
          <section id="contribution" className="case-contribution" tabIndex={-1} aria-labelledby="contribution-heading">
            <h2 id="contribution-heading">{t.contribution}</h2>
            <ul>
              {project.contribution.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <dl className="case-stack">
              <dt>{t.stackLabel}</dt>
              <dd>{project.stack.join(' · ')}</dd>
            </dl>
          </section>
          <ProjectEvidence project={project} locale={locale} />
          <div className="case-body">
            <section><h2>{t.challenge}</h2><p>{project.problem}</p></section>
            <section><h2>{t.decision}</h2><p>{project.decision}</p><p>{project.tradeoff}</p></section>
            <section><h2>{t.result}</h2><p>{project.outcome}</p></section>
          </div>
        </div>
      </main>
    </>
  );
}
