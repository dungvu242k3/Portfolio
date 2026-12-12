import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { experience } from '../content/experience';
import { copy, localizedPath, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { skillGroups } from '../content/skills';
import type { ProjectSlug } from '../lib/content-types';
import { projectContent } from '../lib/project-content';
import './profile-sections.css';

const projectBySlug = new Map(projects.map((project) => [project.slug, project]));
const experienceById = new Map(experience.map((job) => [job.id, job]));
const englishMonth = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function formatMonth(value: string, locale: Locale) {
  if (value === 'Present') return locale === 'vi' ? 'Hiện tại' : value;
  if (locale === 'vi') return `${value.slice(5)}/${value.slice(0, 4)}`;
  return englishMonth.format(new Date(`${value}-01T00:00:00Z`));
}

function ProjectLink({ slug, locale }: { slug: ProjectSlug; locale: Locale }) {
  const project = projectBySlug.get(slug);
  if (!project) return null;
  return (
    <a className="text-action profile-link" href={localizedPath(locale, `/projects/${slug}#contribution`)}>
      {projectContent(project, locale).title}<ArrowRight size={16} aria-hidden="true" />
    </a>
  );
}

export function ExperienceSection({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const vi = locale === 'vi';
  return (
    <section id="experience" className="content-section split-section" tabIndex={-1} aria-labelledby="experience-heading">
      <div>
        <h2 id="experience-heading">{t.experience}</h2>
        <a className="text-action profile-link" href="#skills">{t.skills}<ArrowRight size={16} aria-hidden="true" /></a>
      </div>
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
  return (
    <section id="skills" className="content-section split-section" tabIndex={-1} aria-labelledby="skills-heading">
      <div>
        <h2 id="skills-heading">{copy[locale].skills}</h2>
        <p className="secondary skills-intro">
          {vi ? 'Các công nghệ trong CV, kèm dự án hoặc công việc sử dụng từng nhóm kỹ năng.'
            : 'Technologies from my CV, with projects and work that show where I used them.'}
        </p>
      </div>
      <div className="skill-groups">
        {skillGroups.map((group) => (
          <div className="skill-group" key={group.label.en}>
            <h3>{group.label[locale]}</h3>
            <p className="skill-inventory">
              {group.skills.map((skill) => typeof skill === 'string' ? skill : skill[locale]).join(', ')}
            </p>
            <ul className="skill-evidence">
              {group.evidence.map((item) => {
                const job = item.experience ? experienceById.get(item.experience) : undefined;
                return (
                  <li key={item.project ?? item.experience}>
                    {item.project ? <ProjectLink slug={item.project} locale={locale} /> : job && (
                      <a className="text-action profile-link" href={`#${job.id}`}>
                        {job.company}<ArrowRight size={16} aria-hidden="true" />
                      </a>
                    )}
                    <span className="secondary">{item.technologies}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutSection({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const vi = locale === 'vi';
  return (
    <section id="about" className="content-section split-section" tabIndex={-1} aria-labelledby="about-heading">
      <h2 id="about-heading">{t.about}</h2>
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
