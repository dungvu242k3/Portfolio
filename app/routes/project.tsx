import { ProjectArt } from '../components/project-art';
import { Link, useLocation, useParams, type MetaFunction } from 'react-router';
import { ArrowLeft } from '@phosphor-icons/react/ArrowLeft';
import { copy, languageOf, localizedPath } from '../content/language';
import { projects } from '../content/projects';
import { projectContent } from '../lib/project-content';
import { notFoundMetadata, pageMetadata } from '../lib/metadata';
import { ExternalArrow, SiteMenu } from '../components/site-header';
import { ProjectGallery } from '../components/project-evidence';
import { SectionBackground } from '../components/scene/section-background';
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

  const preview = project.evidence[0];
  const actions = project.links.length || !preview ? project.links : [
    { label: preview.label, url: preview.href ?? preview.asset },
  ];

  return (
    <>
      <SiteMenu />
      <main id="main" className="site-frame detail-page" tabIndex={-1}>
        <SectionBackground scene={`${project.slug}-detail`} />
        <Link viewTransition className="text-action" to={`${localizedPath(locale)}#projects`}>
          <ArrowLeft size={18} aria-hidden="true" />{t.back}
        </Link>
        <div className="detail-intro">
          <header className="detail-header">
            <p className="project-category">{project.category}</p>
            <h1>{project.title}</h1>
            <p className="detail-lede">{project.summary}</p>
            <ul className="project-stack" aria-label={t.stackLabel}>
              {project.stack.map(technology => <li key={technology}>{technology}</li>)}
            </ul>
            {actions.length > 0 && (
              <div className="case-actions">
                {actions.map(link => (
                  <a key={link.url} className="text-action" href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}<ExternalArrow />
                  </a>
                ))}
              </div>
            )}
          </header>
          <div id="evidence">
            <ProjectArt slug={project.slug} locale={locale} priority fullImage={preview?.asset} />
          </div>
        </div>
        <section id="contribution" className="project-flow" aria-labelledby="flow-heading">
          <h2 id="flow-heading">{t.overview}</h2>
          <ol>
            {project.features.map((feature, index) => (
              <li key={feature.title}>
                <h3><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{feature.title}</h3>
                <p>{feature.description}</p>
              </li>
            ))}
          </ol>
        </section>
        <ProjectGallery project={project} locale={locale} />
      </main>
    </>
  );
}
