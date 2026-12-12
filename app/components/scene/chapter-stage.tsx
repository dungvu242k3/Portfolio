import {
  createContext, lazy, Suspense, useCallback, useContext, useEffect, useId, useRef, useState,
  useSyncExternalStore, type ReactNode,
} from 'react';
import { Cube } from '@phosphor-icons/react/Cube';
import { Pause } from '@phosphor-icons/react/Pause';
import type { Locale } from '../../content/language';
import { SceneBoundary } from './scene-boundary';
import './chapter-stage.css';

const ChapterScene = lazy(() => import('./chapter-scene.client'));

export type ChapterKind = 'projects' | 'experience' | 'skills' | 'about' | 'contact';

const environments: Record<ChapterKind, string> = {
  projects: '/images/environments/projects.webp',
  experience: '/images/environments/experience.webp',
  skills: '/images/environments/skills.webp',
  about: '/images/environments/about.webp',
  contact: '/images/environments/contact.webp',
};

type SceneRegistry = {
  active: string | null;
  requested: string | null;
  bind: (id: string, element: HTMLElement | null) => void;
  request: (id: string) => void;
};

const SceneContext = createContext<SceneRegistry | null>(null);
const motionQuery = '(prefers-reduced-motion: no-preference)';
const desktopQuery = '(min-width: 769px) and (pointer: fine) and (hover: hover)';

function subscribeToMotion(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}
function subscribeToDesktop(update: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}
function canMove() { return window.matchMedia(motionQuery).matches; }
function isDesktop() { return window.matchMedia(desktopQuery).matches; }
const noMotion = () => false;

export function ChapterDirector({ children }: { children: ReactNode }) {
  const stages = useRef(new Map<string, HTMLElement>());
  const update = useRef(() => {});
  const [active, setActive] = useState<string | null>(null);
  const [requested, request] = useState<string | null>(null);
  const bind = useCallback((id: string, element: HTMLElement | null) => {
    if (element) stages.current.set(id, element);
    else stages.current.delete(id);
    update.current();
  }, []);

  useEffect(() => {
    let frame = 0;
    const select = () => {
      frame = 0;
      let nearest: string | null = null;
      let best = Infinity;
      if (!document.hidden) {
        for (const [id, stage] of stages.current) {
          const bounds = stage.getBoundingClientRect();
          if (bounds.height === 0 || bounds.bottom < innerHeight * .12 || bounds.top > innerHeight * .87) continue;
          const distance = Math.abs(bounds.top + bounds.height * .5 - innerHeight * .51);
          if (distance < best || id === requested) {
            nearest = id;
            best = distance;
          }
          if (id === requested) break;
        }
      }
      setActive(nearest);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(select); };
    update.current = schedule;
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      update.current = () => {};
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [requested]);

  return <SceneContext.Provider value={{ active, bind, requested, request }}>{children}</SceneContext.Provider>;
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

export function ChapterStage({ kind, locale, selected, angle, onSelect, image, embedded = false }: {
  kind: ChapterKind;
  locale: Locale;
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
  const motion = useSyncExternalStore(subscribeToMotion, canMove, noMotion);
  const desktop = useSyncExternalStore(subscribeToDesktop, isDesktop, noMotion);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const enabled = motion && !failed && !paused && (desktop || director?.requested === id);
  const usesWebGL = enabled && director?.active === id;
  const vi = locale === 'vi';

  return (
    <div ref={ref} data-scene-chapter={kind} data-scene-selection={selected ?? 0}
      className={`chapter-stage${embedded ? ' chapter-stage-embedded' : ''}`}>
      <div className="chapter-environment" aria-hidden="true">
        <img src={environments[kind]} alt="" loading="lazy" decoding="async" />
      </div>
      {!embedded && <div className="chapter-fallback" aria-hidden="true">
        {image ? <img className="chapter-fallback-cover" src={image} alt="" loading="lazy" decoding="async" /> : <><span /><span /><span /></>}
      </div>}
      {usesWebGL && (
        <LiveChapter kind={kind} selected={selected} angle={angle} onSelect={onSelect}
          compact={!desktop} onError={() => setFailed(true)} />
      )}
      {motion && !failed && (!embedded || !desktop) && (
        <button
          className="chapter-switch"
          type="button"
          onClick={() => {
            if (enabled) setPaused(true);
            else { setPaused(false); director?.request(id); }
          }}
        >
          {enabled ? <Pause size={15} aria-hidden /> : <Cube size={15} aria-hidden />}
          {enabled ? (vi ? 'Tắt 3D' : 'Turn off 3D') : (vi ? 'Bật 3D' : 'View 3D')}
        </button>
      )}
    </div>
  );
}
