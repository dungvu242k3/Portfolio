import { Fragment, type CSSProperties } from 'react';
import { MapPin } from '@phosphor-icons/react/MapPin';
import { copy, type Locale } from '../content/language';
import { Workstation } from './scene/workstation';

export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const lines = [t.introLead, ...t.introDetails].map(line => ({
    text: line,
    words: line.split(' '),
  }));
  const totalWords = lines.reduce((count, line) => count + line.words.length, 0);
  return (
    <section className="hero" aria-labelledby="intro-title">
      <div className="hero-intro">
        <h1 id="intro-title">{t.name}</h1>
        <p className="hero-role">{t.role}</p>
        <div className="hero-copy">
          {lines.map(({ text, words }, lineIndex) => {
            const precedingWords = lines.slice(0, lineIndex).reduce((count, line) => count + line.words.length, 0);
            return (
              <p className={lineIndex === 0 ? 'hero-lead' : 'hero-summary'} key={text}>
                <span className="sr-only">{text}</span>
                <span aria-hidden="true">
                  {words.map((word, index) => (
                    <Fragment key={index}>
                      {index > 0 && ' '}
                      <span className="hero-word" style={{
                        '--word-delay': `${110 + 670 * (precedingWords + index) / totalWords}ms`,
                      } as CSSProperties}>{word}</span>
                    </Fragment>
                  ))}
                </span>
              </p>
            );
          })}
        </div>
      </div>
      <Workstation locale={locale} />
      <p className="hero-location"><MapPin size={17} aria-hidden="true" /> {t.location}</p>
    </section>
  );
}
