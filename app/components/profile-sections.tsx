import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { GraduationCap } from '@phosphor-icons/react/GraduationCap';
import { Certificate } from '@phosphor-icons/react/Certificate';
import { Translate } from '@phosphor-icons/react/Translate';
import { Headset } from '@phosphor-icons/react/Headset';
import { Robot } from '@phosphor-icons/react/Robot';
import { Scan } from '@phosphor-icons/react/Scan';
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { experience } from '../content/experience';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { skillGroups } from '../content/skills';
import type { ProjectSlug } from '../lib/content-types';
import { projectContent } from '../lib/project-content';
import { projectCovers } from './project-art';
import { SectionBackground } from './scene/section-background';
import { SceneBoundary } from './scene/scene-boundary';
import './profile-sections.css';

const SkillsOrbit = lazy(() => import('./skills-orbit'));
const projectBySlug = new Map(projects.map((project) => [project.slug, project]));
const experienceById = new Map(experience.map((job) => [job.id, job]));
const milestoneIcons = { edmicro: Headset, vinsmartfuture: Robot, vccorp: Scan };
const englishMonth = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function formatMonth(value: string, locale: Locale) {
  if (value === 'Present') return locale === 'vi' ? 'Hiện tại' : value;
  if (locale === 'vi') return `${value.slice(5)}/${value.slice(0, 4)}`;
  return englishMonth.format(new Date(`${value}-01T00:00:00Z`));
}

function ProjectLink({ slug, locale, preview = false }: { slug: ProjectSlug; locale: Locale; preview?: boolean }) {
  const project = projectBySlug.get(slug);
  if (!project) return null;
  return (
    <a className="text-action profile-link" href={localizedPath(locale, `/projects/${slug}`)}>
      {preview && <img className="skill-project-thumb" src={projectCovers[slug].src} alt=""
        width={104} height={62} loading="lazy" decoding="async" />}
      <span>{projectContent(project, locale).title}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </a>
  );
}

export function ExperienceSection({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const vi = locale === 'vi';
  return (
    <section id="experience" className="content-section" tabIndex={-1} aria-labelledby="experience-heading">
      <h2 id="experience-heading">{t.experience}</h2>
      <SectionBackground scene="experience" />
      <div className="experience-list profile-timeline">
        <span className="career-line" aria-hidden="true" />
        {experience.map((job) => {
          const Icon = milestoneIcons[job.id];
          const role = vi ? job.vi.role : job.role;
          const contributions = vi ? job.vi.contributions : job.contributions;
          return (
            <article key={job.id} id={job.id} className="experience-entry" tabIndex={-1}>
              <span className="career-marker" aria-hidden="true"><Icon size={22} /></span>
              <h3>{job.company}</h3>
              <p className="experience-period">
                <span className="experience-role">{role}</span>
                <time dateTime={job.start}>{formatMonth(job.start, locale)}</time>
                {' – '}
                {job.end === 'Present' ? formatMonth(job.end, locale) : (
                  <time dateTime={job.end}>{formatMonth(job.end, locale)}</time>
                )}
              </p>
              <p className="experience-summary">{contributions.join(' ')}</p>
              {'projects' in job && (
                <div className="experience-project-links">
                  {job.projects.map((slug) => <ProjectLink key={slug} slug={slug} locale={locale} />)}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function SkillsSection({ locale }: { locale: Locale }) {
  const interactive = useSyncExternalStore(subscribeToSkillMotion, allowSkillMotion, () => false);
  const section = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!interactive || !section.current || seen) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setSeen(true);
      }
    }, { rootMargin: '280px 0px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [interactive, seen]);
  const groups = skillGroups.map(group => {
    const evidence = group.evidence.map(item => {
      const job = item.experience ? experienceById.get(item.experience) : undefined;
      const link = item.project ? <ProjectLink slug={item.project} locale={locale} /> : job && (
        <a className="text-action profile-link" href={`#${job.id}`}>
          {job.company}<ArrowRight size={16} aria-hidden="true" />
        </a>
      );
      const tileLink = item.project ? <ProjectLink slug={item.project} locale={locale} preview /> : link;
      return { id: item.project ?? item.experience, technologies: item.technologies, link, tileLink };
    });
    const tiles = group.skills.map(skill => {
      const label = typeof skill === 'string' ? skill : skill[locale];
      const name = typeof skill === 'string' ? skill : skill.en;
      const evidenceName = name === 'NVIDIA DeepStream SDK' ? 'DeepStream' : name;
      const links = evidence
        .filter(item => item.tileLink && item.technologies.split(' · ').includes(evidenceName))
        .map(item => item.tileLink);
      return { name, label, links };
    });
    return { label: group.label[locale], tiles, evidence };
  });
  const allSkills = (
    <div className="skill-groups">
      {groups.map(({ label, tiles, evidence }) => (
        <div className="skill-group" key={label}>
          <h3>{label}</h3>
          <p className="skill-inventory">{tiles.map(tile => tile.label).join(', ')}</p>
          <ul className="skill-evidence">
            {evidence.map(item => <li key={item.id}>
              {item.link}<span className="secondary">{item.technologies}</span>
            </li>)}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <section ref={section} id="skills" className="content-section" tabIndex={-1} aria-labelledby="skills-heading">
      <h2 id="skills-heading">{copy[locale].skills}</h2>
      <SectionBackground scene="skills" />
      {interactive && seen && !failed ? (
        <SceneBoundary onUnavailable={() => setFailed(true)}>
          <Suspense fallback={allSkills}>
            <SkillsOrbit locale={locale} groups={groups} />
          </Suspense>
        </SceneBoundary>
      ) : allSkills}
    </section>
  );
}

const skillMotion = '(prefers-reduced-motion: no-preference)';

function allowSkillMotion() {
  return window.matchMedia(skillMotion).matches;
}

function subscribeToSkillMotion(update: () => void) {
  const query = window.matchMedia(skillMotion);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}

export function AboutSection({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const vi = locale === 'vi';
  return (
    <section id="about" className="content-section" tabIndex={-1} aria-labelledby="about-heading">
      <SectionBackground scene="about" />
      <h2 id="about-heading">{t.about}</h2>
      <div className="education profile-timeline">
        <span className="career-line" aria-hidden="true" />
        <article className="credential">
          <span className="career-marker" aria-hidden="true"><GraduationCap size={24} weight="duotone" /></span>
          <div>
            <div className="credential-meta">
              <span>{vi ? 'Bằng cấp' : 'Degree'}</span>
              <span>{profile.education.period}</span>
            </div>
            <h3>{t.degree}</h3>
            <p>{t.university}</p>
          </div>
        </article>
        <article className="credential credential-vinuni">
          <span className="career-marker" aria-hidden="true"><Certificate size={24} weight="duotone" /></span>
          <div>
            <div className="credential-meta">
              <span>{vi ? 'Chứng chỉ' : 'Certificate'}</span>
              <time dateTime="2026-07">{vi ? 'Cấp 07/2026' : 'Issued Jul 2026'}</time>
            </div>
            <h3>{vi ? 'AI thực chiến' : 'AI in Practice'}</h3>
            <p>VinUni · Vingroup</p>
          </div>
          <a className="certificate-preview" href={profile.certificatePath}
            target="_blank" rel="noopener noreferrer" aria-label={`${t.viewCertificate} · VinUni`}>
            <img src={profile.certificatePath} alt={t.certificate} width={1765} height={1363}
              loading="lazy" decoding="async" fetchPriority="low" />
            <span>{t.viewCertificate} <ArrowUpRight size={15} aria-hidden="true" /></span>
          </a>
        </article>
        <article className="credential">
          <span className="career-marker" aria-hidden="true"><Translate size={24} weight="duotone" /></span>
          <div>
            <div className="credential-meta">{vi ? 'Ngoại ngữ' : 'Language'}</div>
            <h3>
              {vi ? 'Tiếng Anh' : 'English'}
              <span className="language-level">{vi ? 'Trung cấp' : 'Intermediate'}</span>
            </h3>
            <p>{vi ? 'Đọc và viết tài liệu kỹ thuật' : 'Reading and writing technical documentation'}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
