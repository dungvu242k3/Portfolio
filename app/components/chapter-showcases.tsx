import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { EnvelopeSimple } from '@phosphor-icons/react/EnvelopeSimple';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import type { Project } from '../lib/content-types';
import { ChapterStage } from './scene/chapter-stage';
import { artwork, SectionBackground } from './scene/section-background';
import './project-rail.css';

export function ProjectShowcase({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = rail.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) node.dataset.reveal = 'waiting';
      else if (entry.intersectionRatio >= .3) node.dataset.reveal = 'playing';
    }, { threshold: [0, .3] });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="project-rail" ref={rail}>
      <span className="rail-line" aria-hidden="true" />
      <ul aria-labelledby="projects-heading">
        {projects.map(project => (
          <li key={project.slug}>
            <Link viewTransition to={localizedPath(locale, `/projects/${project.slug}`)}>
              <span className="rail-art">
                <img src={`/images/environments/${artwork[project.slug]}.compact.webp`}
                  alt="" loading="lazy" decoding="async" fetchPriority="low" />
              </span>
              <span className="rail-caption">
                <strong>{project.title}</strong>
                <span>{project.category.split(' · ')[0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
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
