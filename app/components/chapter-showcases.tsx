import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Check } from '@phosphor-icons/react/Check';
import { CopySimple } from '@phosphor-icons/react/CopySimple';
import { DownloadSimple } from '@phosphor-icons/react/DownloadSimple';
import { GithubLogo } from '@phosphor-icons/react/GithubLogo';
import { LinkedinLogo } from '@phosphor-icons/react/LinkedinLogo';
import { MapPin } from '@phosphor-icons/react/MapPin';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import type { Project } from '../lib/content-types';
import { ChapterStage } from './scene/chapter-stage';
import { artwork, SectionBackground } from './scene/section-background';
import './project-rail.css';
import './contact.css';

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
  const [feedback, setFeedback] = useState<'copied' | 'manual' | null>(null);
  const email = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setFeedback('copied');
    } catch {
      // If clipboard access is unavailable, select the visible address for manual copying.
      if (!email.current) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
      setFeedback('manual');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(null), 2800);
  }

  return (
    <footer id="contact" className="content-section contact" tabIndex={-1} aria-labelledby="contact-heading">
      <SectionBackground scene="contact" />
      <div className="contact-flight" aria-hidden="true">
        <svg viewBox="0 0 360 145" fill="none">
          <path d="M5 130 C68 132 148 104 144 61 C141 18 81 62 126 86 C171 110 221 76 268 43"
            stroke="#ffce91" strokeWidth="1.5" strokeDasharray="5 8" strokeLinecap="round" />
        </svg>
        <ChapterStage kind="contact" />
      </div>
      <div className="contact-copy">
        <p className="contact-byline">
          <strong>{t.name}</strong>
          <span><MapPin size={17} aria-hidden="true" />{t.location}</span>
        </p>
        <h2 id="contact-heading">{t.contact}<span aria-hidden="true">.</span></h2>
        <p className="contact-intro">{vi
          ? 'Tôi sẵn sàng trao đổi về các vị trí AI\u00a0Engineer và Full\u00a0Stack Developer.'
          : 'I’m open to conversations about AI\u00a0Engineer and Full\u00a0Stack Developer roles.'}</p>
        <div className="contact-email">
          <a ref={email} className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button type="button" onClick={copyEmail}
            title={vi ? 'Sao chép email' : 'Copy email'}
            aria-label={vi ? 'Sao chép email' : 'Copy email'}>
            {feedback === 'copied' ? <Check size={22} aria-hidden /> : <CopySimple size={22} aria-hidden />}
          </button>
          <span className="copy-feedback" role="status">
            {feedback === 'copied' && (vi ? 'Đã sao chép email' : 'Email copied')}
            {feedback === 'manual' && (vi ? 'Chọn Sao chép để lưu địa chỉ' : 'Select Copy to save the address')}
          </span>
        </div>
        <div className="contact-links">
          <a href={profile.cvPath} download aria-label={t.download}>
            <DownloadSimple size={20} aria-hidden />{vi ? 'Tải CV' : 'Download CV'}
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            <GithubLogo size={21} weight="fill" aria-hidden />GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedinLogo size={21} weight="fill" aria-hidden />LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
