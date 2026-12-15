import { Fragment, type CSSProperties } from 'react';
import { GraduationCap } from '@phosphor-icons/react/GraduationCap';
import { copy, type Locale } from '../content/language';
import { profile } from '../content/profile';
import { Painting } from './scene/painting';
import { Workstation } from './scene/workstation';

function PersonalDetails({ locale }: { locale: Locale }) {
  const vi = locale === 'vi';
  return (
    <dl className="hero-facts">
      <div><dt>{vi ? 'Năm sinh' : 'Year of birth'}</dt><dd>{profile.birthYear}</dd></div>
      <div><dt>{vi ? 'Quê quán' : 'Hometown'}</dt><dd>{profile.hometown[locale]}</dd></div>
      <div><dt>{vi ? 'Hiện sống tại' : 'Based in'}</dt><dd>{copy[locale].location}</dd></div>
      <div className="hero-university">
        <dt>{vi ? 'Trường đại học' : 'University'}</dt>
        <dd>
          <a href="#about">
            <GraduationCap size={19} aria-hidden="true" />
            {copy[locale].university}
          </a>
        </dd>
      </div>
    </dl>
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
      {profile.portrait ? (
        <figure className="hero-portrait">
          <img src={profile.portrait} alt={t.name} fetchPriority="high" width="918" height="932" />
        </figure>
      ) : <Workstation locale={locale} />}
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
