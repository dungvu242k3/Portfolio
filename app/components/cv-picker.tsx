import { useEffect, useRef } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight';
import { CaretDown } from '@phosphor-icons/react/CaretDown';
import { Certificate } from '@phosphor-icons/react/Certificate';
import { FilePdf } from '@phosphor-icons/react/FilePdf';
import { copy, type Locale } from '../content/language';
import { profile } from '../content/profile';
import './cv-picker.css';

export function CvPicker({ locale }: { locale: Locale }) {
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const close = () => { if (picker.current) picker.current.open = false; };

  useEffect(() => {
    const element = picker.current;
    if (!element) return;
    const dismiss = (event: Event) => {
      if (element.open && !element.contains(event.target as Node)) element.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && element.open) {
        element.open = false;
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  return (
    <details className="cv-picker" ref={picker}>
      <summary ref={trigger} className="cv-action">
        <span>{copy[locale].viewCV}</span>
        <CaretDown size={14} weight="bold" aria-hidden="true" />
      </summary>
      <div className="cv-options">
        {(['vi', 'en'] as const).map(language => (
          <a key={language} href={profile.cvPath[language]} lang={language} hrefLang={language}
            type="application/pdf" target="_blank" rel="noopener noreferrer"
            onClick={close}>
            <FilePdf size={21} aria-hidden="true" />
            {language === 'vi' ? 'Tiếng Việt' : 'English'}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
        <a className="cv-certificate" href={profile.certificatePath} type="image/jpeg"
          target="_blank" rel="noopener noreferrer" onClick={close}>
          <Certificate size={21} aria-hidden="true" />
          {copy[locale].certificate}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </details>
  );
}
