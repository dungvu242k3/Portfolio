// A screen change is short. Keep the last frame visible while the browser
// scrolls and wait to decode or mount the incoming scene until it settles.
let moving = false;
const listeners = new Set<() => void>();

// Touch browsers can retarget a near miss to a neighbouring button.
// Use the actual contact point for both rotation and page navigation.
export function touchesGlobe(x: number, y: number) {
  return !!document.elementFromPoint(x, y)?.closest('[data-globe-drag]');
}

export function isChangingSection() {
  return moving;
}

export function setChangingSection(next: boolean) {
  if (moving === next) return;
  moving = next;
  listeners.forEach(listener => listener());
}

export function onSectionMotion(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
