import { useEffect, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router';
import { House } from '@phosphor-icons/react/House';
import { SquaresFour } from '@phosphor-icons/react/SquaresFour';
import { Briefcase } from '@phosphor-icons/react/Briefcase';
import { User } from '@phosphor-icons/react/User';
import { EnvelopeSimple } from '@phosphor-icons/react/EnvelopeSimple';
import { DownloadSimple } from '@phosphor-icons/react/DownloadSimple';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { GlobeSimple } from '@phosphor-icons/react/GlobeSimple';
import { copy, languageOf, localizedPath } from '../content/language';
import { profile } from '../content/profile';

const sections = ['projects', 'experience', 'about', 'contact'] as const;

const icons = { projects: SquaresFour, experience: Briefcase, about: User, contact: EnvelopeSimple };

export function SiteMenu() {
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
  const atHome = (pathname.replace(/\/+$/, '') || '/') === home;
  const activeIndex = sections.findIndex(item => item === active) + 1;

  const homeLabel = locale === 'vi' ? 'Trang chủ' : 'Home';
  const languageLabel = other === 'vi' ? 'Tiếng Việt' : 'English';
  const languageCode = other.toUpperCase();

  return (
    <nav className="site-menu" aria-label={labels.navigation}
      data-has-active={atHome || activeIndex > 0}
      style={{ '--menu-index': activeIndex } as CSSProperties}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const menu = event.currentTarget;
        const bounds = menu.getBoundingClientRect();
        menu.style.setProperty('--menu-pointer', `${event.clientX - bounds.left}px`);
      }}
    >
      <a href={home} aria-label={homeLabel} title={homeLabel}
        aria-current={atHome && !active ? 'page' : undefined}>
        <House size={21} aria-hidden="true" />
        <span className="menu-label">{homeLabel}</span>
      </a>
      {sections.map(id => {
        const Icon = icons[id];
        return (
          <a key={id} href={`${home}#${id}`} aria-label={labels[id]} title={labels[id]}
            aria-current={active === id ? 'location' : undefined}>
            <Icon size={21} aria-hidden="true" />
            <span className="menu-label">{labels[id]}</span>
          </a>
        );
      })}
      <a className="language-switch" href={localizedPath(other, pathname) + hash}
        lang={other} hrefLang={other} title={languageLabel}
        onClick={event => { event.currentTarget.hash = window.location.hash; }}>
        <GlobeSimple size={21} aria-hidden="true" />
        <span className="menu-label">{languageLabel}</span>
        <span className="menu-short">
          {languageCode}<span className="sr-only"> ({languageLabel})</span>
        </span>
      </a>
      <a href={profile.cvPath} aria-label={labels.download} title={labels.download} download>
        <DownloadSimple size={21} aria-hidden="true" />
        <span className="menu-label">{locale === 'vi' ? 'Tải CV' : 'Download CV'}</span>
        <span className="menu-short" aria-hidden="true">CV</span>
      </a>
    </nav>
  );
}

export function ExternalArrow() {
  return <ArrowUpRight aria-hidden="true" size={17} />;
}
