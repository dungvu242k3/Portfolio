import { Fragment, useRef, type CSSProperties } from 'react';
import { copy, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { Painting } from './scene/painting';
import { useSceneVisibility } from './scene/scene-motion';
import { Workstation } from './scene/workstation';

function PersonalDetails({ locale }: { locale: Locale }) {
  const vi = locale === 'vi';
  return (
    <dl className="hero-facts">
      <div><dt>{vi ? 'Năm sinh' : 'Year of birth'}</dt><dd>{profile.birthYear}</dd></div>
      <div><dt>{vi ? 'Quê quán' : 'Hometown'}</dt><dd>{profile.hometown[locale]}</dd></div>
      <div><dt>{vi ? 'Hiện sống tại' : 'Based in'}</dt><dd>{copy[locale].location}</dd></div>
    </dl>
  );
}

function Portrait({ locale }: { locale: Locale }) {
  const frame = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(frame);
  const portrait = profile.portrait;
  if (!portrait) return <Workstation locale={locale} />;

  return (
    <figure className="hero-portrait">
      <div className="portrait-frame" ref={frame} data-visible={visible}>
        <picture>
          <source media="(max-width: 56rem)" srcSet={portrait.mobile} />
          <img src={portrait.src} alt={locale === 'vi' ? 'Chân dung minh họa Vũ Việt Dũng' : 'Illustrated portrait of Vu Viet Dung'}
            fetchPriority="high" width="896" height="1120" />
        </picture>
        <span className="portrait-lights" aria-hidden="true">
          <span className="portrait-glint" />
          <span className="portrait-reflection" />
          <span className="portrait-mote" />
          <span className="portrait-mote" />
          <span className="portrait-mote" />
        </span>
      </div>
    </figure>
  );
}

export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const words = t.introLead.split(' ');
  return (
    <section className="hero" aria-labelledby="intro-title">
      <span className="night-sky" aria-hidden="true">
        <Painting name="hanoi-twilight" priority />
      </span>
      <Portrait locale={locale} />
      <div className="hero-intro">
        <h1 id="intro-title">{t.name}</h1>
        <p className="hero-role">{t.role}</p>
        <PersonalDetails locale={locale} />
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
    </section>
  );
}
