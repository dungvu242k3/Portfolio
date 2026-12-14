import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { EnvelopeSimple } from '@phosphor-icons/react/EnvelopeSimple';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import type { Project } from '../lib/content-types';
import { projectCovers } from './project-art';
import { ChapterStage } from './scene/chapter-stage';
import { SectionBackground } from './scene/section-background';

export function ProjectShowcase({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [active, setActive] = useState(0);
  const current = projects[active];
  const vi = locale === 'vi';
  return (
    <div className="chapter-projects">
      <ChapterStage kind="projects" selected={active} onSelect={setActive}
        image={projectCovers[current.slug].src} />
      <div className="chapter-project-controls" role="group" aria-label={vi ? 'Chọn dự án' : 'Choose a project'}>
        {projects.map((project, index) => (
          <button type="button" key={project.slug} aria-pressed={index === active} onClick={() => setActive(index)}>
            {project.title}
          </button>
        ))}
        <Link viewTransition className="text-action chapter-current-project" to={localizedPath(locale, `/projects/${current.slug}`)}>
          {vi ? 'Mở dự án' : 'Open project'} · {current.title}<ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function ContactSection({ locale }: { locale: Locale }) {
  const vi = locale === 'vi';
  const t = copy[locale];
  const [opened, setOpened] = useState(0);
  return (
    <footer id="contact" className="content-section contact chapter-contact" tabIndex={-1} aria-labelledby="contact-heading">
      <SectionBackground scene="contact" />
      <div>
        <h2 id="contact-heading">{t.contact}</h2>
        <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className="socials">
          <a className="text-action" href={profile.cvPath} download>{t.download}<ArrowDown size={17} aria-hidden /></a>
          <a className="text-action" href={profile.github}>GitHub <ArrowUpRight size={17} aria-hidden /></a>
          <a className="text-action" href={profile.linkedin}>LinkedIn <ArrowUpRight size={17} aria-hidden /></a>
        </div>
      </div>
      <div>
        <ChapterStage kind="contact" selected={opened} onSelect={setOpened} />
        <button className="chapter-action" type="button" aria-pressed={opened === 1}
          onClick={() => setOpened(value => 1 - value)}>
          <EnvelopeSimple size={17} aria-hidden />
          {opened ? (vi ? 'Đóng phong thư' : 'Close envelope') : (vi ? 'Mở phong thư' : 'Open envelope')}
        </button>
      </div>
    </footer>
  );
}
