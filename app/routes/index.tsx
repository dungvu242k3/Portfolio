import { useLocation, type MetaFunction } from 'react-router';
import { SiteMenu } from '../components/site-header';
import { Hero } from '../components/hero';
import { ProjectSummary } from '../components/project-summary';
import { AboutSection, ExperienceSection, SkillsSection } from '../components/profile-sections';
import { copy, languageOf } from '../content/language';
import { ContactSection, ProjectShowcase } from '../components/chapter-showcases';
import { ChapterDirector } from '../components/scene/chapter-stage';
import { SectionBackground } from '../components/scene/section-background';
import { useSectionScroll } from '../components/use-section-scroll';
import { portfolioProjects, projectContent } from '../lib/project-content';
import { pageMetadata } from '../lib/metadata';

export const meta: MetaFunction = ({ location }) => {
  const locale = languageOf(location.pathname);
  const t = copy[locale];
  return pageMetadata({ locale, path: '/', title: `${t.name} | ${t.role}`, description: t.intro });
};

export default function Home() {
  useSectionScroll();
  const { pathname } = useLocation();
  const locale = languageOf(pathname);
  const t = copy[locale];
  const visibleProjects = portfolioProjects.map((project) => projectContent(project, locale));

  return (
    <>
      <SiteMenu />
      <ChapterDirector>
      <main id="main" className="home-page" tabIndex={-1}>
        <Hero locale={locale} />
        <div className="site-frame">
        <section id="projects" className="content-section" tabIndex={-1} aria-labelledby="projects-heading">
          <header className="projects-overview">
            <SectionBackground scene="projects" />
            <h2 id="projects-heading">{t.featured}</h2>
            <ProjectShowcase projects={visibleProjects} locale={locale} />
          </header>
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

        <ContactSection locale={locale} />
        </div>
      </main>
      </ChapterDirector>
    </>
  );
}
