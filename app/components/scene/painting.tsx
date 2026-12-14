import { useEffect, useRef } from 'react';
import type { Artwork } from './section-background';

export function Painting({ name, priority = false }: { name: Artwork; priority?: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const path = `/images/environments/${name}`;

  useEffect(() => {
    const node = frame.current;
    if (!node || !window.IntersectionObserver || !window.ResizeObserver) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const network = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    let visible = false;
    let controller: AbortController | undefined;

    function update() {
      if (
        !visible ||
        document.hidden ||
        !motion.matches ||
        network?.saveData ||
        network?.effectiveType?.endsWith('2g')
      ) {
        controller?.abort();
        controller = undefined;
        return;
      }
      if (controller || !node) return;
      controller = new AbortController();
      const { signal } = controller;
      import('./paint-motion.client')
        .then((module) => module.animatePainting(node, name, signal))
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
    motion.addEventListener('change', update);
    network?.addEventListener?.('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      controller?.abort();
      observer.disconnect();
      motion.removeEventListener('change', update);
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
