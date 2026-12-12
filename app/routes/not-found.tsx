import { useLocation, type MetaFunction } from 'react-router';
import { SiteHeader } from '../components/site-header';
import { copy, languageOf, localizedPath } from '../content/language';
import { notFoundMetadata } from '../lib/metadata';

export const meta: MetaFunction = ({ location }) => notFoundMetadata(languageOf(location.pathname));

export default function NotFound() {
  const locale = languageOf(useLocation().pathname);
  const t = copy[locale];
  return (
    <>
      <SiteHeader />
      <main id="main" className="site-frame detail-page" tabIndex={-1}>
        <header className="detail-header">
          <p className="secondary">404</p>
          <h1>{t.missing}</h1>
          <p className="hero-summary">{t.missingHint}</p>
        </header>
        <div className="hero-actions">
          <a className="action" href={localizedPath(locale)}>{t.home}</a>
          <a className="text-action" href={`${localizedPath(locale)}#projects`}>{t.viewWork}</a>
        </div>
      </main>
    </>
  );
}
