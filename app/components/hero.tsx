import { Fragment, type CSSProperties } from 'react';
import { MapPin } from '@phosphor-icons/react/MapPin';
import { copy, type Locale } from '../content/language';
import { Workstation } from './scene/workstation';

export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const words = t.introLead.split(' ');
  return (
    <section className="hero" aria-labelledby="intro-title">
      <div className="hero-intro">
        <h1 id="intro-title">{t.name}</h1>
        <p className="hero-role">{t.role}</p>
        <div className="hero-copy">
          <p className="hero-lead">
            <span className="sr-only">{t.introLead}</span>
            <span aria-hidden="true">
              {words.map((word, index) => (
                <Fragment key={index}>
                  {index > 0 && ' '}
                  <span className="hero-word" style={{
                    '--word-delay': `${70 + 240 * index / words.length}ms`,
                  } as CSSProperties}>{word}</span>
                </Fragment>
              ))}
            </span>
          </p>
          {t.introDetails.map(({ company, description }, index) => (
            <p key={company} className="hero-summary" style={{ animationDelay: `${110 + index * 70}ms` }}>
              <span className="hero-company">{company}</span>, {description}
            </p>
          ))}
        </div>
      </div>
      <Workstation locale={locale} />
      <p className="hero-location"><MapPin size={17} aria-hidden="true" /> {t.location}</p>
    </section>
  );
}
