import { copy, type Locale } from '../content/language';
import type { Project } from '../lib/content-types';

export function ProjectGallery({ project, locale }: { project: Project; locale: Locale }) {
  // The first capture is already displayed beside the project summary.
  const images = project.evidence.slice(1).filter(item => item.asset !== undefined);
  if (!images.length) return null;
  const t = copy[locale];
  return (
    <section className="project-gallery" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">{t.gallery}</h2>
      <div>
        {images.map(item => (
          <figure key={item.asset}>
            <a href={item.asset} target="_blank" rel="noopener noreferrer" aria-label={`${t.fullImage} · ${item.label}`}>
              <img src={item.asset.replace(/\.(jpg|png)$/, '.compact.webp')} alt={item.label}
                width={item.width} height={item.height} loading="lazy" decoding="async" />
            </a>
            <figcaption>{item.label}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
