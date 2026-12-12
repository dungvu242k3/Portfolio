import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Cube } from '@phosphor-icons/react/Cube';
import { Pause } from '@phosphor-icons/react/Pause';
import { Play } from '@phosphor-icons/react/Play';
import { localizedPath, type Locale } from '../../content/language';
import { site } from '../../content/site';
import { ExternalArrow } from '../site-header';
import { SceneBoundary } from './scene-boundary';
import { useHydrated, useSceneConditions } from './scene-motion';
import './workstation.css';

const HeroScene = lazy(() => import('./hero-scene.client'));

const strings = {
  vi: {
    title: 'Góc làm việc', description: 'Màn hình: Cognitive Atelier',
    show: 'Xem 3D', pause: 'Tạm dừng', resume: 'Tiếp tục',
    loading: 'Đang tải 3D', fallback: 'Đang hiển thị ảnh tĩnh',
    alt: 'Góc làm việc minh họa với màn hình Cognitive Atelier, bàn phím và đèn bàn.',
  },
  en: {
    title: 'Workspace', description: 'Cognitive Atelier on the monitor',
    show: 'View 3D', pause: 'Pause', resume: 'Resume',
    loading: 'Loading 3D', fallback: 'Showing the static image',
    alt: 'Illustrated workspace with Cognitive Atelier on the monitor, a keyboard and a desk lamp.',
  },
};

export function Workstation({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const stage = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const { desktop, reduced, foreground, saveData, inView } = useSceneConditions(stage);
  const [manual, setManual] = useState(false);
  const [autoStarted, setAutoStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const poster = site.scene?.poster;

  useEffect(() => {
    if (!desktop || reduced || saveData || !inView || !foreground || autoStarted || manual || failed) return;
    const start = () => setAutoStarted(true);
    if (typeof window.requestIdleCallback === 'function') {
      const request = window.requestIdleCallback(start, { timeout: 1800 });
      return () => window.cancelIdleCallback(request);
    }
    const timeout = window.setTimeout(start, 450);
    return () => window.clearTimeout(timeout);
  }, [desktop, reduced, saveData, inView, foreground, autoStarted, manual, failed]);

  const prepared = hydrated && !failed && (manual || autoStarted);
  const mounted = prepared && !reduced && (manual || desktop);
  const running = mounted && !paused && inView && foreground;
  const showingScene = mounted && ready;
  const state = failed ? 'unavailable' : !mounted ? 'poster' : !ready ? 'loading' : running ? 'ready' : 'paused';
  const notice = failed ? t.fallback : state === 'loading' ? t.loading : '';
  const ControlIcon = !mounted ? Cube : paused ? Play : Pause;

  return (
    <figure className="workstation" data-scene-state={state}>
      <div className="workstation-stage" ref={stage}>
        <img
          src={poster?.path ?? '/images/projects/cognitive-roadmap.jpg'}
          alt={t.alt}
          width={poster?.width ?? 1440}
          height={poster?.height ?? 900}
          className="workstation-poster"
          decoding="async"
        />
        {prepared && (
          <div className="workstation-canvas" data-visible={showingScene} aria-hidden="true">
            <SceneBoundary onUnavailable={() => setFailed(true)}>
              <Suspense fallback={null}>
                <HeroScene
                  playing={running}
                  compact={!desktop}
                  onReady={() => setReady(true)}
                  onUnavailable={() => setFailed(true)}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <figcaption className="workstation-caption">
        <a className="workstation-project" href={localizedPath(locale, '/projects/cognitive-atelier')}>
          <span><strong>{t.title}</strong><span>{t.description}</span></span><ExternalArrow />
        </a>
        {hydrated && !reduced && !failed && (
          <button
            className="workstation-control"
            type="button"
            disabled={mounted && !ready}
            onClick={() => mounted ? setPaused(!paused) : setManual(true)}
          >
            <ControlIcon size={17} aria-hidden="true" />
            {mounted ? (paused ? t.resume : t.pause) : t.show}
          </button>
        )}
      </figcaption>
      <span className={notice ? 'workstation-notice' : 'sr-only'} role="status">{notice}</span>
    </figure>
  );
}
