import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { House } from '@phosphor-icons/react/House';
import { SquaresFour } from '@phosphor-icons/react/SquaresFour';
import { Briefcase } from '@phosphor-icons/react/Briefcase';
import { Graph } from '@phosphor-icons/react/Graph';
import { EnvelopeSimple } from '@phosphor-icons/react/EnvelopeSimple';
import { DownloadSimple } from '@phosphor-icons/react/DownloadSimple';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { GlobeSimple } from '@phosphor-icons/react/GlobeSimple';
import { copy, languageOf, localizedPath } from '../content/language';
import { profile } from '../content/profile';

const sections = ['projects', 'experience', 'skills', 'contact'] as const;

const icons = { projects: SquaresFour, experience: Briefcase, skills: Graph, contact: EnvelopeSimple };

export function SiteMenu() {
  const { pathname, hash } = useLocation();
  const [section, setSection] = useState('');
  const [anchor, setAnchor] = useState('');
  const [atTop, setAtTop] = useState(true);
  const active = pathname.includes('/projects/') ? 'projects' : section;
  function selectDestination(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The router restores scroll after navigation. Mark the requested item
    // immediately, even on a slow frame or a repeated click on the same URL.
    const destination = event.currentTarget.hash;
    setSection(destination.slice(1));
    setAnchor(destination);
  }
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(
      '.home-page :is(#projects, .project-row, #experience, #skills, #about, #contact)'
    )).reverse();
    if (!targets.length) return;
    function update() {
      setAtTop(window.scrollY < 12);
      const current = targets.find(el => el.getBoundingClientRect().top <= innerHeight * .36);
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      // Each project has a language-independent anchor within the Projects section.
      const target = bottom ? document.getElementById('contact') : current;
      setSection(target?.closest('section, footer')?.id ?? '');
      setAnchor(target ? '#' + target.id : '');
    }
    update();
    const resize = window.ResizeObserver && new ResizeObserver(update);
    targets.forEach(el => resize?.observe(el));
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      resize?.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, [pathname, hash]);
  const locale = languageOf(pathname);
  const other = locale === 'en' ? 'vi' : 'en';
  const labels = copy[locale];
  const home = localizedPath(locale);
  const atHome = localizedPath(locale, pathname) === home;
  const activeIndex = sections.findIndex(item => item === active) + 1;
  const localeHash = atHome ? anchor : hash;

  const homeLabel = locale === 'vi' ? 'Trang chủ' : 'Home';
  const languageLabel = other === 'vi' ? 'Tiếng Việt' : 'English';
  const languageCode = other.toUpperCase();

  return (
    <nav className="site-menu" aria-label={labels.navigation}
      data-has-active={(atHome && !active) || activeIndex > 0}
      data-on-hero={atHome && !active && atTop}
      style={{ '--menu-index': activeIndex } as CSSProperties}
    >
      <Link to={home} aria-label={homeLabel} title={homeLabel} onClick={selectDestination}
        aria-current={atHome && !active ? 'page' : undefined}>
        <House size={21} aria-hidden="true" />
        <span className="menu-label">{homeLabel}</span>
      </Link>
      {sections.map(id => {
        const Icon = icons[id];
        return (
          <Link key={id} to={`${home}#${id}`} aria-label={labels[id]} title={labels[id]} onClick={selectDestination}
            aria-current={active === id ? 'location' : undefined}>
            <Icon size={21} aria-hidden="true" />
            <span className="menu-label">{labels[id]}</span>
          </Link>
        );
      })}
      <a className="language-switch" href={localizedPath(other, pathname) + localeHash}
        lang={other} hrefLang={other} title={languageLabel}
        onClick={event => { if (!atHome) event.currentTarget.hash = window.location.hash; }}>
        <GlobeSimple size={21} aria-hidden="true" />
        <span className="menu-label">{languageLabel}</span>
        <span className="menu-short">
          {languageCode}<span className="sr-only"> ({languageLabel})</span>
        </span>
      </a>
      <a className="cv-action" href={profile.cvPath} aria-label={labels.download} title={labels.download} download>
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
