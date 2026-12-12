import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { GlobeSimple } from '@phosphor-icons/react/GlobeSimple';
import { copy, languageOf, localizedPath } from '../content/language';
import type { Locale } from '../content/language';
import { profile } from '../content/profile';

const sections = ['projects', 'experience', 'about', 'contact'] as const;

function SectionNavigation({ locale, className, active }: { active: string; locale: Locale; className: string }) {
  const labels = copy[locale];
  const home = localizedPath(locale);
  return (
    <nav className={`header-nav ${className}`} aria-label={labels.navigation}>
      {sections.map((section) => <a key={section} aria-current={active === section ? 'location' : undefined} href={`${home}#${section}`}>{labels[section]}</a>)}
    </nav>
  );
}

export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const [section, setSection] = useState('');
  const active = pathname.includes('/projects/') ? 'projects' : section;
  useEffect(() => {
    const targets = sections.map(id => document.getElementById(id)).reverse();
    if (!targets.some(Boolean)) return;
    function update() {
      const current = targets.find(el => el && el.getBoundingClientRect().top <= innerHeight * .36);
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const aboutTarget = window.location.hash === '#about' && current?.id === 'about';
      setSection(bottom && !aboutTarget ? 'contact' : current?.id ?? '');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, [pathname]);
  const locale = languageOf(pathname);
  const other = locale === 'en' ? 'vi' : 'en';
  const labels = copy[locale];
  const home = localizedPath(locale);

  return (
    <header className="site-header">
      <div className="site-frame header-layout">
        <a className="wordmark" href={home}>
          <svg aria-hidden="true" viewBox="0 0 36 36" width="32" height="32">
            <path d="M1 8 9 4 18 24 27 4 35 8 22 33H14Z" fill="#bda4ff"/>
            <path d="M1 8 9 4 22 33H14Z" fill="#9070ec"/>
            <path d="M13 4H23L18 15Z" fill="#f6eeff"/>
          </svg>
          {labels.name}</a>
        <SectionNavigation active={active} locale={locale} className="desktop-nav" />
        <div className="header-actions">
          <a
            className="language-switch"
            href={localizedPath(other, pathname) + hash}
            lang={other}
            hrefLang={other}
            onClick={(event) => {
              event.currentTarget.hash = window.location.hash;
            }}
          >
            <GlobeSimple size={17} aria-hidden="true" />
            {other === 'vi' ? 'Tiếng Việt' : 'English'}
          </a>
          <a className="action button-small" href={profile.cvPath} aria-label={labels.download} download>
            {locale === 'vi' ? 'CV tiếng Anh' : 'Download CV'}
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <SectionNavigation active={active} locale={locale} className="mobile-nav" />
      </div>
    </header>
  );
}

export function ExternalArrow() {
  return <ArrowUpRight aria-hidden="true" size={17} />;
}
