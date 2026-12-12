import { ArrowDown } from '@phosphor-icons/react/ArrowDown';
import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { MapPin } from '@phosphor-icons/react/MapPin';
import { copy, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { Workstation } from './scene/workstation';

export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section className="hero" aria-labelledby="intro-title">
      <div className="hero-intro">
        <p className="hero-location"><MapPin size={17} aria-hidden="true" /> {t.location}</p>
        <h1 id="intro-title">{t.name}</h1>
        <p className="hero-role">{t.role}</p>
        <p className="hero-summary">{t.intro}</p>
        <div className="hero-actions">
          <a className="action" href={profile.cvPath} download>{t.download}<ArrowDown size={18} aria-hidden="true" /></a>
          <a className="text-action" href="#projects">{t.viewWork}<ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </div>
      <Workstation locale={locale} />
    </section>
  );
}
