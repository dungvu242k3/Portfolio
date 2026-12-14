import { useEffect, useRef } from 'react';
import type { Artwork } from './section-background';
import { connection } from './scene-motion';
import { isChangingSection, onSectionMotion } from './section-motion';

export function Painting({ name, priority = false }: { name: Artwork; priority?: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const path = `/images/environments/${name}`;

  useEffect(() => {
    const node = frame.current;
    // The skills globe draws its shooting stars in the same canvas as the sphere.
    if (name === 'skill-orbit' || !node || !window.IntersectionObserver || !window.ResizeObserver) return;
    const artwork = name;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const reducedData = matchMedia('(prefers-reduced-data: reduce)');
    const network = connection();
    let visible = false;
    let controller: AbortController | undefined;

    function update() {
      if (isChangingSection() && !document.hidden) return;
      if (
        !visible ||
        document.hidden ||
        !motion.matches ||
        reducedData.matches ||
        network?.saveData ||
        network?.effectiveType?.endsWith('2g') ||
        (network?.downlink ?? Infinity) < 1
      ) {
        controller?.abort();
        controller = undefined;
        return;
      }
      if (controller || !node) return;
      controller = new AbortController();
      const { signal } = controller;
      import('./paint-motion.client')
        .then((module) => module.animatePainting(node, artwork, signal))
        .catch(() => {
          if (controller?.signal === signal) controller.abort();
        });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5;
        update();
      },
      { threshold: 0.5 },
    );
    observer.observe(node.parentElement ?? node);
    const unsubscribe = onSectionMotion(update);
    motion.addEventListener('change', update);
    reducedData.addEventListener('change', update);
    network?.addEventListener?.('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      unsubscribe();
      controller?.abort();
      observer.disconnect();
      motion.removeEventListener('change', update);
      reducedData.removeEventListener('change', update);
      network?.removeEventListener?.('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [name]);

  return (
    <span ref={frame} className="painting" data-painting={name}>
      <picture>
        <source media="(max-width: 48rem)" srcSet={`${path}.compact.webp`} />
        <img
          src={`${path}.webp`}
          alt=""
          width={1600}
          height={900}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'low'}
          decoding="async"
        />
      </picture>
    </span>
  );
}
