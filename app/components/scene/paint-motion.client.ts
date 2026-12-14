import type { Artwork } from './section-background';
import type { Painter } from './illustration';
import { bridgeTrain, trackingTrain } from './paint-trains';
import { messengers, storybook } from './paint-fables';
import { airship, garden, lake, lighthouse, observatory, switchboard } from './paint-landscapes';
import { archive, greenhouse, junction, relay } from './paint-details';

type Scene = {
  draw: Painter;
  bounds: [left: number, top: number, right: number, bottom: number];
  plate?: boolean;
  cels?: 'train' | 'courier';
};

// Coordinates in the source illustration, before object-fit and responsive cropping.
const scenes: Record<Artwork, Scene> = {
  'hanoi-twilight': { draw: lake, bounds: [0, 544, 1672, 673] },
  'project-hangar': { draw: airship, bounds: [536, 12, 1510, 418], plate: true },
  'career-viaduct': { draw: bridgeTrain, bounds: [0, 178, 726, 462], plate: true, cels: 'train' },
  'skill-orbit': { draw: observatory, bounds: [528, 0, 1672, 485] },
  'about-garden': { draw: garden, bounds: [0, 166, 1050, 849] },
  'contact-beacon': { draw: lighthouse, bounds: [332, 0, 1672, 789] },
  'crm-station': { draw: switchboard, bounds: [0, 243, 981, 891] },
  'atelier-book': { draw: storybook, bounds: [788, 0, 1590, 710], plate: true },
  'chat-flight': { draw: messengers, bounds: [50, 82, 825, 618], plate: true, cels: 'courier' },
  'camera-arcade': { draw: trackingTrain, bounds: [874, 340, 1600, 941], plate: true, cels: 'train' },
  'crm-archive': { draw: archive, bounds: [308, 0, 1672, 674] },
  'atelier-canopy': { draw: greenhouse, bounds: [0, 0, 1672, 941] },
  'chat-relay': { draw: relay, bounds: [0, 0, 1672, 324] },
  'camera-junction': { draw: junction, bounds: [148, 56, 1672, 941] },
};

async function loadArt(file: string) {
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.alt = '';
  image.src = `/images/environments/${file}.webp`;
  await image.decode();
  return image;
}

export async function animatePainting(frame: HTMLElement, name: Artwork, signal: AbortSignal) {
  if (signal.aborted) return;
  const scene = scenes[name];
  const overlay = document.createElement('span');
  overlay.className = 'painting-motion';
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const small = matchMedia('(pointer: coarse), (max-width: 48rem)').matches;

  // Keep the original illustration visible until every layer has decoded.
  const [plate, cels] = await Promise.all([
    scene.plate ? loadArt(`${name}-plate${small ? '.compact' : ''}`) : undefined,
    scene.cels ? loadArt(`${scene.cels}-cels`) : undefined,
  ]);
  if (signal.aborted) return;
  const assets = { plate, cels };
  if (plate) overlay.append(plate);
  overlay.append(canvas);
  frame.append(overlay);

  const limited = navigator.hardwareConcurrency <= 4;
  const fps = limited ? 24 : small ? 30 : 48;
  const budget = limited ? 320000 : small ? 540000 : 950000;
  const interval = 1000 / fps;
  let nextFrame = 0;
  let nextPaint = performance.now();
  let last = nextPaint;
  let elapsed = 0;
  let drawable = false;

  function resize() {
    const width = frame.clientWidth;
    const height = frame.clientHeight;
    const scale = Math.max(width / 1672, height / 941);
    const [fx, fy] = getComputedStyle(frame.querySelector('img')!).objectPosition.split(' ').map(parseFloat);
    const originX = ((width - scale * 1672) * fx) / 100;
    const originY = ((height - scale * 941) * fy) / 100;
    const [x0, y0, x1, y1] = scene.bounds;
    const left = Math.max(0, Math.floor(originX + x0 * scale));
    const top = Math.max(0, Math.floor(originY + y0 * scale));
    const w = Math.ceil(Math.min(width, originX + x1 * scale)) - left;
    const h = Math.ceil(Math.min(height, originY + y1 * scale)) - top;
    drawable = w > 0 && h > 0;
    canvas.hidden = !drawable;
    if (!drawable) return;
    const density = Math.min(devicePixelRatio, 1.6, Math.sqrt(budget / (w * h)));
    canvas.width = Math.ceil(w * density);
    canvas.height = Math.ceil(h * density);
    Object.assign(canvas.style, {
      left: left + 'px',
      top: top + 'px',
      width: w + 'px',
      height: h + 'px',
    });
    ctx.setTransform(scale * density, 0, 0, scale * density, (originX - left) * density, (originY - top) * density);
    paint();
  }

  function paint() {
    if (!drawable) return;
    ctx.clearRect(0, 0, 1672, 941);
    ctx.save();
    scene.draw(ctx, elapsed, assets);
    ctx.restore();
  }

  function tick(now: number) {
    if (now >= nextPaint) {
      elapsed += Math.min((now - last) / 1000, 0.1);
      last = now;
      nextPaint += interval;
      if (nextPaint < now) nextPaint = now + interval;
      paint();
    }
    nextFrame = requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(resize);
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(nextFrame);
      observer.disconnect();
      overlay.remove();
    },
    { once: true },
  );
  resize();
  observer.observe(frame);
  if (scene.plate) overlay.animate({ opacity: [0, 1] }, { duration: 230 });
  nextFrame = requestAnimationFrame(tick);
}
