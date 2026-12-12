import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const subscribeToHydration = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(subscribeToHydration, () => true, () => false);
}

export function useSceneConditions(ref: RefObject<HTMLDivElement | null>) {
  const [conditions, setConditions] = useState({ desktop: false, reduced: true, foreground: false, saveData: false });
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const largePointer = matchMedia('(min-width: 769px) and (pointer: fine) and (hover: hover)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const read = () => setConditions({
      desktop: largePointer.matches,
      reduced: motion.matches,
      foreground: !document.hidden,
      saveData: connection?.saveData ?? false,
    });
    read();
    largePointer.addEventListener('change', read);
    motion.addEventListener('change', read);
    document.addEventListener('visibilitychange', read);
    return () => {
      largePointer.removeEventListener('change', read);
      motion.removeEventListener('change', read);
      document.removeEventListener('visibilitychange', read);
    };
  }, []);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    if (typeof window.IntersectionObserver !== 'function') {
      const update = () => {
        const { bottom, top } = stage.getBoundingClientRect();
        setInView(bottom > 0 && top < window.innerHeight);
      };
      update();
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      return () => {
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
      };
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.12 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [ref]);

  return { ...conditions, inView };
}
