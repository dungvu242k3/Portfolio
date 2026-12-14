import { useEffect, useState, type RefObject } from 'react';

type Connection = EventTarget & {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
};
type Device = Navigator & { deviceMemory?: number; connection?: Connection };
type Quality = 'poster' | 'compact' | 'full';

export function connection() {
  return (navigator as Device).connection;
}

export function canPrefetch() {
  const network = connection();
  return !document.hidden && navigator.onLine && !network?.saveData &&
    (!network?.effectiveType || network.effectiveType === '4g') &&
    !slowTransfer() &&
    (network?.downlink ?? Infinity) >= 3 && (network?.rtt ?? 0) < 300 &&
    !matchMedia('(prefers-reduced-data: reduce)').matches;
}

function slowTransfer() {
  // NetworkInformation can be missing or stale. Check the entry bundle as well.
  const entry = performance.getEntriesByType('resource').find(resource =>
    resource.name.includes('/assets/entry.client-')) as PerformanceResourceTiming | undefined;
  if (!entry || !entry.transferSize || !entry.encodedBodySize) return false;
  const duration = entry.responseEnd - entry.responseStart;
  return duration > 750 && entry.encodedBodySize / duration < 180;
}

function chooseQuality(device: Device, compact: boolean, reduced: boolean): Quality {
  const network = device.connection;
  const cores = device.hardwareConcurrency || 4;
  const memory = device.deviceMemory;
  if (reduced || typeof WebGL2RenderingContext === 'undefined' || device.onLine === false || network?.saveData ||
      ['slow-2g', '2g', '3g'].includes(network?.effectiveType ?? '') ||
      (network?.downlink ?? Infinity) < 2 || (network?.rtt ?? 0) >= 400) return 'poster';
  if (cores <= 2 || (memory && memory <= 2) || (compact && cores <= 4)) return 'poster';
  if (compact || cores <= 4 || (memory && memory <= 4)) return 'compact';
  return 'full';
}

export function useSceneQuality() {
  const [quality, setQuality] = useState<Quality>('poster');
  useEffect(() => {
    const device: Device = navigator;
    const compact = matchMedia('(max-width: 48rem), (pointer: coarse)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)');
    let slowStart = slowTransfer();
    let idle: number | undefined;
    let timer: number | undefined;
    const cancel = () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
    const update = (event?: Event) => {
      cancel();
      if (event && (event.target === device.connection || event.type === 'online')) slowStart = false;
      const next = chooseQuality(device, compact.matches, reduced.matches);
      if (slowStart || next === 'poster') {
        setQuality('poster');
        return;
      }
      if (document.readyState !== 'complete' || document.hidden) return;
      const start = () => setQuality(next);
      if (window.requestIdleCallback) idle = window.requestIdleCallback(start, { timeout: 350 });
      else timer = window.setTimeout(start, 40);
    };
    const sources = [compact, reduced, device.connection];
    sources.forEach(source => source?.addEventListener?.('change', update));
    window.addEventListener('load', update);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      cancel();
      sources.forEach(source => source?.removeEventListener?.('change', update));
      window.removeEventListener('load', update);
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return quality;
}

export function useSceneVisibility(ref: RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .12;
      update();
    }, { threshold: .12 });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
  return visible;
}
