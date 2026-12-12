import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { useLocation, type MetaFunction } from 'react-router';
import { ExternalArrow, SiteHeader } from '../components/site-header';
import { Hero } from '../components/hero';
import { ProjectSummary } from '../components/project-summary';
import { AboutSection, ExperienceSection, SkillsSection } from '../components/profile-sections';
import { copy, languageOf } from '../content/language';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { projectContent } from '../lib/project-content';
import type { ProjectSlug } from '../lib/content-types';
import { pageMetadata } from '../lib/metadata';

const order = [
  'customer-support-crm', 'cognitive-atelier', 'cf-chat', 'multi-camera-tracking',
] satisfies ProjectSlug[];

export const meta: MetaFunction = ({ location }) => {
  const locale = languageOf(location.pathname);
  const t = copy[locale];
  return pageMetadata({ locale, path: '/', title: `${t.name} | ${t.role}`, description: t.intro });
};

export default function Home() {
  const { pathname } = useLocation();
  const locale = languageOf(pathname);
  const t = copy[locale];
  const visibleProjects = order.flatMap((slug) => projects.filter((project) => project.slug === slug))
    .map((project) => projectContent(project, locale));

  return (
    <>
      <SiteHeader />
      <main id="main" className="site-frame" tabIndex={-1}>
        <Hero locale={locale} />

        <section id="projects" className="content-section" tabIndex={-1} aria-labelledby="projects-heading">
          <h2 id="projects-heading">{t.featured}</h2>
          <div className="project-list">
            {visibleProjects.filter((project) => project.featured).map((project) => (
              <ProjectSummary key={project.slug} project={project} locale={locale} />
            ))}
          </div>
          <div className="project-list">
            <h2 className="more-projects-heading">{t.moreProjects}</h2>
            {visibleProjects.filter((project) => !project.featured).map((project) => (
              <ProjectSummary key={project.slug} project={project} locale={locale} />
            ))}
          </div>
        </section>

        <ExperienceSection locale={locale} />
        <SkillsSection locale={locale} />
        <AboutSection locale={locale} />

        <footer id="contact" className="content-section contact" tabIndex={-1} aria-labelledby="contact-heading">
          <h2 id="contact-heading">{t.contact}</h2>
          <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="socials">
            <a className="text-action" href={profile.cvPath} download>{t.download}<ArrowDown size={17} aria-hidden="true" /></a>
            <a className="text-action" href={profile.github}>GitHub <ExternalArrow /></a>
            <a className="text-action" href={profile.linkedin}>LinkedIn <ExternalArrow /></a>
          </div>
        </footer>
      </main>
    </>
  );
}
