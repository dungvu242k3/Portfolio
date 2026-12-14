import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { isChangingSection, onSectionMotion } from './section-motion';
import type { Locale } from '../../content/language';
import { site } from '../../content/site';
import { SceneBoundary } from './scene-boundary';
import { useRenderQuality } from './chapter-stage';
import { useSceneVisibility } from './scene-motion';
import { Painting } from './painting';

const HeroScene = lazy(() => import('./hero-scene.client'));

export function Workstation({ locale }: { locale: Locale }) {
  const quality = useRenderQuality();
  const stage = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(stage);
  const poster = site.scene?.poster;
  return (
    <figure className="workstation">
      <span className="night-sky" aria-hidden="true">
        <Painting name="hanoi-twilight" priority />
      </span>
      <div className="workstation-stage" ref={stage}>
        <picture>
          <source media="(max-width: 48rem)" srcSet="/images/hero-poster-twilight.compact.webp" />
          <img
            src={poster?.path ?? '/images/projects/cognitive-roadmap.jpg'}
            alt={locale === 'vi' ? 'Góc làm việc với màn hình máy tính, bàn phím và đèn bàn.' : poster?.alt}
            width={poster?.width ?? 1440}
            height={poster?.height ?? 900}
            className="workstation-poster"
            decoding="async"
          />
        </picture>
        {quality !== 'poster' && <LiveDesk visible={visible} compact={quality === 'compact'} />}
      </div>
    </figure>
  );
}

function LiveDesk({ visible, compact }: { visible: boolean; compact: boolean }) {
  const [prepared, setPrepared] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lampOn, setLampOn] = useState(true);

  useEffect(() => {
    if (!visible || prepared) return;
    const prepare = () => {
      if (!isChangingSection() && !document.hidden) setPrepared(true);
    };
    const frame = requestAnimationFrame(prepare);
    const unsubscribe = onSectionMotion(prepare);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, [prepared, visible]);

  if (!prepared || failed) return null;
  return (
    <div className="workstation-canvas" data-visible={ready} aria-hidden="true">
      <SceneBoundary onUnavailable={() => setFailed(true)}>
        <Suspense fallback={null}>
          <HeroScene
            playing={visible}
            compact={compact}
            lampOn={lampOn}
            onLamp={() => setLampOn(on => !on)}
            onMonitor={() => { window.location.hash = 'projects'; }}
            onReady={() => setReady(true)}
            onUnavailable={() => setFailed(true)}
          />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
