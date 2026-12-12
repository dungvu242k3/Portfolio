import { useEffect } from 'react';

const desktopMotion = '(min-width: 48.01rem) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)';
const sections = '.hero, .projects-overview, .project-row, #experience, #skills, #about, #contact';
const layers = [
  '.hero-intro > *', '.workstation-stage', '.hero-location',
  '#projects-heading', '.chapter-projects .chapter-stage', '.chapter-project-controls > *',
  '.project-art', '.project-copy > *',
  '#experience > div:first-child', '.experience-entry',
  '#skills > div:first-child', '.orbit-visual', '.orbit-index', '.skill-board', '.skill-reference',
  '#about > div:first-child', '.about-content > div',
  '#contact h2', '#contact .email', '#contact .socials', '#contact > div:last-child',
].join(', ');

function reveal(section: HTMLElement, direction: number) {
  section.querySelectorAll<HTMLElement>(layers).forEach((element, index) => {
    const visual = element.matches('.project-art, .chapter-stage, .orbit-visual, .workstation-stage');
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

  function onWheel(event: WheelEvent) {
    if (innerHeight < 320 || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    if (event.target instanceof Element && event.target.closest('textarea, select, [contenteditable="true"], [role="dialog"]')) return;

    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    const momentum = direction === lastDirection && now - lastWheel < 125;
    lastWheel = now;
    lastDirection = direction;
    event.preventDefault();
    if (moving || momentum) return;

    const stops = scrollStops(steps);
    if (direction < 0) stops.reverse();
    const top = stops.find(position => (position - scrollY) * direction > 3);
    if (top === undefined) return;

    moving = true;
    timeout = window.setTimeout(unlock, 950);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scrollend', unlock);
  return () => {
    unlock();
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
    const query = matchMedia(desktopMotion);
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
