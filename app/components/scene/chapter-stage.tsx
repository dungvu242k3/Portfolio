import {
  createContext, lazy, Suspense, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode,
} from 'react';
import { SceneBoundary } from './scene-boundary';
import { useSceneQuality } from './scene-motion';
import './chapter-stage.css';

const ChapterScene = lazy(() => import('./chapter-scene.client'));

export type ChapterKind = 'projects' | 'experience' | 'skills' | 'about' | 'contact';

type SceneRegistry = {
  quality: ReturnType<typeof useSceneQuality>;
  active: string | null;
  bind: (id: string, element: HTMLElement | null) => void;
};

const SceneContext = createContext<SceneRegistry | null>(null);

export function useRenderQuality() {
  return useContext(SceneContext)?.quality ?? 'poster';
}

export function ChapterDirector({ children }: { children: ReactNode }) {
  const quality = useSceneQuality();
  const stages = useRef(new Map<string, HTMLElement>());
  const observer = useRef<IntersectionObserver | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const bind = useCallback((id: string, element: HTMLElement | null) => {
    const previous = stages.current.get(id);
    if (previous) observer.current?.unobserve(previous);
    if (element) {
      stages.current.set(id, element);
      observer.current?.observe(element);
    } else stages.current.delete(id);
  }, []);

  useEffect(() => {
    if (quality === 'poster' || typeof IntersectionObserver === 'undefined') return;
    let timer: number | undefined;
    let current: string | null = null;
    const select = () => {
      let nearest: string | null = null;
      let best = Infinity;
      if (!document.hidden) {
        for (const [id, stage] of stages.current) {
          const bounds = stage.getBoundingClientRect();
          if (!bounds.height || bounds.bottom < innerHeight * .12 || bounds.top > innerHeight * .87) continue;
          const distance = Math.abs(bounds.top + bounds.height * .5 - innerHeight * .51);
          if (distance < best) {
            nearest = id;
            best = distance;
          }
        }
      }
      if (nearest === current) return;
      current = nearest;
      window.clearTimeout(timer);
      setActive(null);
      // Avoid creating a WebGL context for each section during a quick swipe.
      if (nearest) timer = window.setTimeout(() => setActive(nearest), 130);
    };
    const watcher = new IntersectionObserver(select, { threshold: [0, .15, .35, .55, .75, 1] });
    observer.current = watcher;
    stages.current.forEach(stage => watcher.observe(stage));
    document.addEventListener('visibilitychange', select);
    return () => {
      window.clearTimeout(timer);
      observer.current = null;
      watcher.disconnect();
      document.removeEventListener('visibilitychange', select);
      setActive(null);
    };
  }, [quality]);

  return <SceneContext.Provider value={{ active, bind, quality }}>{children}</SceneContext.Provider>;
}

type ViewProps = {
  kind: ChapterKind;
  selected?: number;
  angle?: number;
  onSelect?: (index: number) => void;
  compact: boolean;
};

function LiveChapter({ onError, ...scene }: ViewProps & { onError: () => void }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="chapter-canvas" data-ready={ready} aria-hidden="true">
      <SceneBoundary onUnavailable={onError}>
        <Suspense fallback={null}>
          <ChapterScene {...scene} onReady={() => setReady(true)} onUnavailable={onError} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}

export function ChapterStage({ kind, selected, angle, onSelect, image, embedded = false }: {
  kind: ChapterKind;
  selected?: number;
  angle?: number;
  onSelect?: (index: number) => void;
  image?: string;
  embedded?: boolean;
}) {
  const id = useId();
  const director = useContext(SceneContext);
  const bind = director?.bind;
  const ref = useCallback((node: HTMLDivElement | null) => bind?.(id, node), [bind, id]);
  const [failed, setFailed] = useState(false);
  const environment = `/images/environments/${kind}`;

  return (
    <div ref={ref} data-scene-chapter={kind} data-scene-selection={selected ?? 0}
      className={`chapter-stage${embedded ? ' chapter-stage-embedded' : ''}`}>
      <picture className="chapter-environment" aria-hidden="true">
        <source media="(max-width: 48rem)" srcSet={`${environment}.compact.webp`} />
        <img src={`${environment}.webp`} alt="" loading="lazy" decoding="async" fetchPriority="low" />
      </picture>
      {!embedded && <div className="chapter-fallback" aria-hidden="true">
        {image ? <img className="chapter-fallback-cover" fetchPriority="low" src={image} alt="" loading="lazy" decoding="async" /> : <><span /><span /><span /></>}
      </div>}
      {!failed && director?.active === id && director.quality !== 'poster' && (
        <LiveChapter kind={kind} selected={selected} angle={angle} onSelect={onSelect}
          compact={director.quality === 'compact'} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
