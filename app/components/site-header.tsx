import { useLocation } from 'react-router';
import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { GlobeSimple } from '@phosphor-icons/react/GlobeSimple';
import { copy, languageOf, localizedPath } from '../content/language';
import type { Locale } from '../content/language';
import { profile } from '../content/profile';

const sections = ['projects', 'experience', 'about', 'contact'] as const;

function SectionNavigation({ locale, className }: { locale: Locale; className: string }) {
  const labels = copy[locale];
  const home = localizedPath(locale);
  return (
    <nav className={`header-nav ${className}`} aria-label={labels.navigation}>
      {sections.map((section) => <a key={section} href={`${home}#${section}`}>{labels[section]}</a>)}
    </nav>
  );
}

export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const locale = languageOf(pathname);
  const other = locale === 'en' ? 'vi' : 'en';
  const labels = copy[locale];
  const home = localizedPath(locale);

  return (
    <header className="site-header">
      <div className="site-frame header-layout">
        <a className="wordmark" href={home}>{labels.name}</a>
        <SectionNavigation locale={locale} className="desktop-nav" />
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
        <SectionNavigation locale={locale} className="mobile-nav" />
      </div>
    </header>
  );
}

export function ExternalArrow() {
  return <ArrowUpRight aria-hidden="true" size={17} />;
}
