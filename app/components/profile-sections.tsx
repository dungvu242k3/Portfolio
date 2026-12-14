import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { experience } from '../content/experience';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { skillGroups } from '../content/skills';
import type { ProjectSlug } from '../lib/content-types';
import { projectContent } from '../lib/project-content';
import { projectCovers } from './project-art';
import { ChapterStage } from './scene/chapter-stage';
import { SectionBackground } from './scene/section-background';
import { SceneBoundary } from './scene/scene-boundary';
import './profile-sections.css';

const SkillsOrbit = lazy(() => import('./skills-orbit'));
const projectBySlug = new Map(projects.map((project) => [project.slug, project]));
const experienceById = new Map(experience.map((job) => [job.id, job]));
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
    <a className="text-action profile-link" href={localizedPath(locale, `/projects/${slug}#contribution`)}>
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
  const [milestone, setMilestone] = useState(0);
  const selectMilestone = (index: number) => {
    setMilestone(index);
    const id = experience[index]?.id;
    if (id) window.location.hash = id;
  };
  return (
    <section id="experience" className="content-section split-section" tabIndex={-1} aria-labelledby="experience-heading">
      <div>
        <h2 id="experience-heading">{t.experience}</h2>
        <a className="text-action profile-link" href="#skills">{t.skills}<ArrowRight size={16} aria-hidden="true" /></a>
        <div className="chapter-profile">
          <ChapterStage kind="experience" selected={milestone} onSelect={selectMilestone} />
          <div className="chapter-links">
            {experience.map((job, index) => (
              <a key={job.id} href={`#${job.id}`} onClick={() => setMilestone(index)}>{job.company}</a>
            ))}
          </div>
        </div>
      </div>
      <SectionBackground scene="experience" />
      <div className="experience-list">
        {experience.map((job) => {
          const role = vi ? job.vi.role : job.role;
          const contributions = vi ? job.vi.contributions : job.contributions;
          return (
            <article key={job.id} id={job.id} className="experience-entry" tabIndex={-1}>
              <p className="experience-period">
                <time dateTime={job.start}>{formatMonth(job.start, locale)}</time>
                {' – '}
                {job.end === 'Present' ? formatMonth(job.end, locale) : (
                  <time dateTime={job.end}>{formatMonth(job.end, locale)}</time>
                )}
              </p>
              <h3>{job.company}</h3>
              <p className="experience-role">{role}</p>
              <ul>{contributions.map((item) => <li key={item}>{item}</li>)}</ul>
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
  const vi = locale === 'vi';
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
      return { label, links };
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
      <div>
        <h2 id="skills-heading">{copy[locale].skills}</h2>
        <p className="secondary skills-intro">
          {vi ? 'Các công nghệ trong CV, kèm dự án hoặc công việc sử dụng từng nhóm kỹ năng.'
            : 'Technologies from my CV, with projects and work that show where I used them.'}
        </p>
      </div>
      <SectionBackground scene="skills" />
      {interactive && seen && !failed ? (
        <SceneBoundary onUnavailable={() => setFailed(true)}>
          <Suspense fallback={allSkills}>
            <SkillsOrbit locale={locale} groups={groups} />
            <details className="skill-reference">
              <summary>{vi ? 'Xem toàn bộ kỹ năng' : 'View all skills'}</summary>
              {allSkills}
            </details>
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
  const [view, setView] = useState(0);
  return (
    <section id="about" className="content-section split-section" tabIndex={-1} aria-labelledby="about-heading">
      <div>
        <h2 id="about-heading">{t.about}</h2>
        <div className="chapter-profile">
          <ChapterStage kind="about" selected={view} onSelect={setView} />
          <button className="chapter-action" type="button" onClick={() => setView(value => 1 - value)}>
            {vi ? 'Đổi góc nhìn' : 'Change viewpoint'}
          </button>
        </div>
      </div>
      <SectionBackground scene="about" />
      <div className="about-content">
        <div>
          <h3>{t.education}</h3>
          <p>{t.degree}</p>
          <p className="secondary">{t.university} · {profile.education.period}</p>
        </div>
        <div>
          <h3>{vi ? 'Chứng chỉ' : 'Certification'}</h3>
          <p>AI in Practice · Vingroup</p>
          <p className="secondary">{vi ? 'Hoàn thành tháng 06/2026' : 'Completed Jun 2026'}</p>
        </div>
        <div>
          <h3>{vi ? 'Tiếng Anh' : 'English'}</h3>
          <p>{vi ? 'Trung cấp · Đọc và viết tài liệu kỹ thuật' : 'Intermediate · Professional reading and technical documentation'}</p>
        </div>
      </div>
    </section>
  );
}
