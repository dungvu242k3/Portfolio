import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Cube } from '@phosphor-icons/react/Cube';
import { Lamp } from '@phosphor-icons/react/Lamp';
import { Monitor } from '@phosphor-icons/react/Monitor';
import { Pause } from '@phosphor-icons/react/Pause';
import { Play } from '@phosphor-icons/react/Play';
import { type Locale } from '../../content/language';
import { site } from '../../content/site';
import { SceneBoundary } from './scene-boundary';
import { useHydrated, useSceneConditions } from './scene-motion';

const HeroScene = lazy(() => import('./hero-scene.client'));

const strings = {
  vi: {
    title: 'Góc làm việc 3D',
    show: 'Xem 3D', pause: 'Tạm dừng', resume: 'Tiếp tục',
    loading: 'Đang tải 3D', fallback: 'Đang hiển thị ảnh tĩnh',
    lamp: 'Đèn bàn', monitor: 'Xem dự án qua màn hình',
    alt: 'Góc làm việc minh họa với màn hình máy tính, bàn phím và đèn bàn.',
  },
  en: {
    title: '3D workspace',
    show: 'View 3D', pause: 'Pause', resume: 'Resume',
    loading: 'Loading 3D', fallback: 'Showing the static image',
    lamp: 'Desk lamp', monitor: 'View projects on the monitor',
    alt: 'Illustrated workspace with a monitor, a keyboard and a desk lamp.',
  },
};

export function Workstation({ locale }: { locale: Locale }) {
  const t = strings[locale];
  const stage = useRef<HTMLDivElement>(null);
  const projectLink = useRef<HTMLAnchorElement>(null);
  const hydrated = useHydrated();
  const { desktop, reduced, foreground, saveData, inView } = useSceneConditions(stage);
  const [manual, setManual] = useState(false);
  const [autoStarted, setAutoStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lampOn, setLampOn] = useState(true);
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
    <figure className="workstation" data-scene-state={state} data-lamp={lampOn ? 'on' : 'off'}>
      <picture className="night-sky" aria-hidden="true">
        <source media="(max-width: 48rem)" srcSet="/images/environments/landing-mobile.webp" />
        <img src="/images/environments/landing.webp" alt="" width={1600} height={900} fetchPriority="high" />
      </picture>
      <div className="workstation-stage" ref={stage}>
        <img
          src={poster?.path ?? '/images/projects/cognitive-roadmap.jpg'}
          alt={t.alt}
          width={poster?.width ?? 1440}
          height={poster?.height ?? 900}
          className="workstation-poster" data-hidden={showingScene}
          decoding="async"
        />
        {prepared && (
          <div className="workstation-canvas" data-visible={showingScene} aria-hidden="true">
            <SceneBoundary onUnavailable={() => setFailed(true)}>
              <Suspense fallback={null}>
                <HeroScene
                  playing={running}
                  compact={!desktop}
                  lampOn={lampOn}
                  onLamp={() => setLampOn(on => !on)}
                  onMonitor={() => projectLink.current?.click()}
                  onReady={() => setReady(true)}
                  onUnavailable={() => setFailed(true)}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <figcaption className="workstation-caption">
        <span className="sr-only">{t.title}</span>
        {showingScene && <>
          <a className="workstation-control" href="#projects" aria-label={t.monitor} title={t.monitor} ref={projectLink}>
            <Monitor size={18} aria-hidden="true" />
          </a>
          <button className="workstation-control" type="button" aria-label={t.lamp} aria-pressed={lampOn}
            title={t.lamp} onClick={() => setLampOn(on => !on)}>
            <Lamp size={18} aria-hidden="true" />
          </button>
        </>}
        {hydrated && !reduced && !failed && (
          <button
            className="workstation-control"
            type="button"
            disabled={mounted && !ready}
            onClick={() => mounted ? setPaused(!paused) : setManual(true)}
          >
            <ControlIcon size={17} aria-hidden="true" />
            <span className={mounted ? 'sr-only' : ''}>{mounted ? (paused ? t.resume : t.pause) : t.show}</span>
          </button>
        )}
      </figcaption>
      <span className={notice ? 'workstation-notice' : 'sr-only'} role="status">{notice}</span>
    </figure>
  );
}
