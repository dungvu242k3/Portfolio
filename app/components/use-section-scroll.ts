import { useEffect } from 'react';

const sectionMotion = '(min-height: 320px) and (prefers-reduced-motion: no-preference)';
const nativeControls = 'textarea, select, input, [contenteditable="true"], [role="dialog"]';
const sections = '.hero, .projects-overview, .project-row, #experience, #skills, #about, #contact';
const layers = [
  '.hero-intro > *', '.workstation-stage', '.hero-location',
  '#projects-heading', '.chapter-projects .chapter-stage', '.chapter-project-controls > *',
  '.project-row .section-background picture', '.project-copy > *',
  '#experience > div:first-child', '.experience-entry',
  '#skills > div:first-child', '.orbit-visual', '.orbit-index', '.skill-board', '.skill-reference',
  '#about > div:first-child', '.about-content > div',
  '#contact h2', '#contact .email', '#contact .socials', '#contact > div:last-child',
].join(', ');

function reveal(section: HTMLElement, direction: number) {
  section.querySelectorAll<HTMLElement>(layers).forEach((element, index) => {
    const visual = element.matches('.chapter-stage, .orbit-visual, .workstation-stage');
    if (element.matches('.section-background picture')) {
      element.animate({ opacity: [.35, 1] }, { duration: 420, easing: 'ease-out' });
      return;
    }
    const start = visual
      ? `perspective(1100px) translateY(${direction * 54}px) rotateY(${direction * -9}deg) scale(.91)`
      : `translateY(${direction * 34}px)`;
    element.animate([
      { opacity: 0, transform: start },
      { opacity: 1, transform: 'none' },
    ], {
      duration: visual ? 620 : 460,
      delay: Math.min(index, 6) * 48,
      easing: 'cubic-bezier(.18,.8,.22,1)',
      fill: 'backwards',
    });
  });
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
  let moving = false;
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

  function unlock() {
    window.clearTimeout(timeout);
    moving = false;
  }

  function advance(direction: number) {
    if (moving) return;
    const stops = scrollStops(steps);
    if (direction < 0) stops.reverse();
    const top = stops.find(position => (position - scrollY) * direction > 3);
    if (top === undefined) return;

    moving = true;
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
  window.addEventListener('scrollend', unlock);
  return () => {
    unlock();
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('touchcancel', cancelSwipe);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scrollend', unlock);
    observer.disconnect();
    delete home.dataset.sectionScroll;
  };
}

export function useSectionScroll() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>('.home-page');
    if (!home || typeof IntersectionObserver === 'undefined') return;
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
