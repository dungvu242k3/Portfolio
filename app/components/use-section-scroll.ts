import { useEffect } from 'react';
import { isChangingSection, onSectionMotion, setChangingSection, touchesGlobe } from './scene/section-motion';

const sectionMotion = '(min-height: 320px) and (prefers-reduced-motion: no-preference)';
const nativeControls = 'textarea, select, input, [contenteditable="true"], [role="dialog"]';
const sections = '.hero, .projects-overview, .project-row, #experience, #skills, #about, #contact';
const layers = [
  '.hero-intro > *', '.workstation-stage', '.hero-location',
  '#projects-heading',
  '.project-row .scene-window', '.project-copy > *',
  '#experience-heading',
  '#skills > div:first-child', '.orbit-visual', '.orbit-index', '.skill-board', '.skill-reference',
  '#about > div:first-child', '.about-content > div',
  '#contact h2', '#contact .email', '#contact .socials', '#contact > div:last-child',
].join(', ');

function reveal(section: HTMLElement, direction: number) {
  const compact = matchMedia('(pointer: coarse)').matches;
  section.querySelectorAll<HTMLElement>(layers).forEach((element, index) => {
    const visual = element.matches('.chapter-stage, .orbit-visual, .workstation-stage');
    if (element.matches('.project-row .scene-window')) {
      element.animate({ opacity: [.35, 1] }, { duration: 420, easing: 'ease-out' });
      return;
    }
    const start = visual && !compact
      ? `perspective(1100px) translateY(${direction * 54}px) rotateY(${direction * -9}deg) scale(.91)`
      : `translateY(${direction * 34}px)`;
    element.animate([
      { opacity: 0, transform: start },
      { opacity: 1, transform: 'none' },
    ], {
      duration: compact ? 340 : visual ? 620 : 460,
      delay: Math.min(index, 6) * (compact ? 28 : 48),
      easing: 'cubic-bezier(.18,.8,.22,1)',
      fill: 'backwards',
    });
  });
}

// On short screens, queue each job only when it comes into view. Keep earlier
// jobs visible until the whole timeline has left the viewport.
function watchExperience(home: HTMLElement) {
  const list = home.querySelector<HTMLElement>('.experience-list');
  if (!list) return;
  const jobs = Array.from(list.querySelectorAll<HTMLElement>('.experience-entry'));
  const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const headingSpace = 32;
  let running: HTMLElement | undefined;
  const reset = () => {
    running = undefined;
    list.removeAttribute('data-playing');
    jobs.forEach(job => job.removeAttribute('data-shown'));
  };

  const update = () => {
    const bounds = list.getBoundingClientRect();
    if (bounds.bottom <= inset || bounds.top >= innerHeight) {
      reset();
      return;
    }
    if (running || isChangingSection()) return;
    running = jobs.find(job => {
      if (job.hasAttribute('data-shown')) return false;
      const box = job.getBoundingClientRect();
      return box.bottom > inset && box.top <= innerHeight - headingSpace;
    });
    if (!running) return;
    list.setAttribute('data-playing', '');
    running.setAttribute('data-shown', '');
  };
  const advance = (event: AnimationEvent) => {
    if (event.animationName !== 'show-job' || event.target !== running) return;
    running = undefined;
    update();
  };

  list.addEventListener('animationend', advance);
  const observer = new IntersectionObserver(update, { rootMargin: `-${inset}px 0px -${headingSpace}px` });
  observer.observe(list);
  jobs.forEach(job => observer.observe(job));
  const unsubscribe = onSectionMotion(update);
  update();
  return () => {
    unsubscribe();
    observer.disconnect();
    list.removeEventListener('animationend', advance);
    reset();
  };
}

// Keep long sections readable when the viewport is short or a skills panel expands.
function scrollStops(steps: HTMLElement[]) {
  const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const available = Math.max(1, innerHeight - inset);
  const limit = document.documentElement.scrollHeight - innerHeight;
  const stops: number[] = [];
  for (const section of steps) {
    const box = section.getBoundingClientRect();
    const top = section === steps[0] ? 0 : Math.min(limit, scrollY + box.top - inset);
    stops.push(top);
    const end = Math.min(limit, scrollY + box.bottom - innerHeight);
    const intro = section.querySelector('.hero-intro');
    if (intro && intro.getBoundingClientRect().bottom + scrollY <= innerHeight) continue;
    const padding = parseFloat(getComputedStyle(section).paddingBottom);
    if (end - top <= padding + 2) continue;
    let position = top;
    while (end - position > available) {
      position += available * .85;
      stops.push(position);
    }
    stops.push(end);
  }
  return stops;
}

function enableSectionScroll(home: HTMLElement) {
  const steps = Array.from(home.querySelectorAll<HTMLElement>(sections));
  let destination: number | undefined;
  let settledTimer = 0;
  let stops: number[] | undefined;
  const geometry = new ResizeObserver(() => { stops = undefined; });
  steps.forEach(step => geometry.observe(step));
  const invalidate = () => { stops = undefined; };
  window.addEventListener('resize', invalidate);
  let lastWheel = -Infinity;
  let lastDirection = 0;
  let timeout = 0;
  let initial = true;
  let swipe: { x: number; y: number; vertical: boolean } | null = null;

  const observer = new IntersectionObserver(entries => {
    if (initial) {
      initial = false;
      return;
    }
    for (const entry of entries) {
      if (entry.intersectionRatio < .2) continue;
      const direction = entry.boundingClientRect.top > innerHeight / 2 ? 1 : -1;
      reveal(entry.target as HTMLElement, direction);
    }
  }, { threshold: .2 });
  steps.forEach(step => observer.observe(step));
  home.dataset.sectionScroll = 'true';
  const stopExperience = watchExperience(home);

  function unlock() {
    window.clearTimeout(settledTimer);
    window.clearTimeout(timeout);
    destination = undefined;
    setChangingSection(false);
  }

  function onScroll() {
    if (destination === undefined) return;
    window.clearTimeout(settledTimer);
    // Some mobile browsers omit scrollend after an interrupted gesture.
    settledTimer = window.setTimeout(unlock, 120);
  }

  function onEnd() {
    if (destination !== undefined && Math.abs(scrollY - destination) <= 3) unlock();
  }

  function advance(direction: number) {
    if (destination !== undefined) return;
    stops ??= scrollStops(steps);
    const y = scrollY;
    const top = direction < 0
      ? stops.slice().reverse().find(position => position < y - 3)
      : stops.find(position => position > y + 3);
    if (top === undefined) return;

    destination = top;
    setChangingSection(true);
    timeout = window.setTimeout(unlock, 950);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function onWheel(event: WheelEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    if (event.target instanceof Element && event.target.closest(nativeControls)) return;

    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    const momentum = direction === lastDirection && now - lastWheel < 125;
    lastWheel = now;
    lastDirection = direction;
    event.preventDefault();
    if (!momentum) advance(direction);
  }

  function cancelSwipe() {
    swipe = null;
  }

  function onTouchStart(event: TouchEvent) {
    cancelSwipe();
    if (event.touches.length !== 1 || event.defaultPrevented || (window.visualViewport?.scale ?? 1) > 1) return;
    if (event.target instanceof Element && event.target.closest(nativeControls)) return;
    const touch = event.touches[0];
    // The gesture belongs to its starting surface, even if it crosses the globe's edge.
    if (touchesGlobe(touch.clientX, touch.clientY)) return;
    swipe = { x: touch.clientX, y: touch.clientY, vertical: false };
  }

  function onTouchMove(event: TouchEvent) {
    if (!swipe) return;
    if (event.touches.length !== 1 || !event.cancelable || event.defaultPrevented) return cancelSwipe();
    const touch = event.touches[0];
    // Leave horizontal gestures to the skills orbit and browser navigation.
    if (!swipe.vertical && Math.abs(touch.clientX - swipe.x) >= Math.abs(touch.clientY - swipe.y)) {
      return cancelSwipe();
    }
    swipe.vertical = true;
    event.preventDefault();
  }

  function onTouchEnd(event: TouchEvent) {
    const start = swipe;
    cancelSwipe();
    if (!start?.vertical || event.touches.length || event.defaultPrevented) return;
    const distance = start.y - event.changedTouches[0].clientY;
    if (Math.abs(distance) >= 24) advance(Math.sign(distance));
  }

  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('touchcancel', cancelSwipe);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', onEnd);
  return () => {
    stopExperience?.();
    unlock();
    geometry.disconnect();
    window.removeEventListener('resize', invalidate);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('touchcancel', cancelSwipe);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('scrollend', onEnd);
    observer.disconnect();
    delete home.dataset.sectionScroll;
  };
}

export function useSectionScroll() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>('.home-page');
    if (!home || !window.IntersectionObserver || !window.ResizeObserver) return;
    const query = matchMedia(sectionMotion);
    let cleanup: (() => void) | undefined;
    const update = () => {
      cleanup?.();
      cleanup = query.matches ? enableSectionScroll(home) : undefined;
    };
    update();
    query.addEventListener('change', update);
    return () => {
      cleanup?.();
      query.removeEventListener('change', update);
    };
  }, []);
}
