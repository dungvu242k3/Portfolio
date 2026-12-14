import type { Artwork } from './section-background';
import type { Painter } from './illustration';
import { bridgeTrain, trackingTrain } from './paint-trains';
import { isBookOpen, messengers, prepareBook, storybook } from './paint-fables';
import { canPrefetch } from './scene-motion';
import { isChangingSection } from './section-motion';
import { airship, garden, lake, lighthouse, switchboard } from './paint-landscapes';
import { archive, greenhouse, junction, relay } from './paint-details';

type Scene = {
  draw: Painter;
  bounds: [left: number, top: number, right: number, bottom: number];
  plate?: boolean;
  cels?: 'train' | 'courier';
};

// Coordinates in the source illustration, before object-fit and responsive cropping.
type AnimatedArtwork = Exclude<Artwork, 'skill-orbit'>;
const scenes: Record<AnimatedArtwork, Scene> = {
  'hanoi-twilight': { draw: lake, bounds: [0, 544, 1672, 673] },
  'project-hangar': { draw: airship, bounds: [536, 12, 1510, 418], plate: true },
  'career-viaduct': { draw: bridgeTrain, bounds: [0, 238, 677, 451], plate: true, cels: 'train' },
  'about-garden': { draw: garden, bounds: [0, 166, 1050, 849] },
  'contact-beacon': { draw: lighthouse, bounds: [332, 0, 1672, 789] },
  'crm-station': { draw: switchboard, bounds: [0, 243, 981, 891] },
  'atelier-book': { draw: storybook, bounds: [822, 0, 1548, 688], plate: true },
  'chat-flight': { draw: messengers, bounds: [142, 154, 766, 590], plate: true, cels: 'courier' },
  'camera-arcade': { draw: trackingTrain, bounds: [906, 415, 1510, 941], plate: true, cels: 'train' },
  'crm-archive': { draw: archive, bounds: [308, 0, 1672, 674] },
  'atelier-canopy': { draw: greenhouse, bounds: [0, 0, 1672, 941] },
  'chat-relay': { draw: relay, bounds: [0, 0, 1672, 324] },
  'camera-junction': { draw: junction, bounds: [148, 56, 1672, 941] },
};

const decoded = new Map<string, Promise<HTMLImageElement>>();

function loadArt(file: string) {
  const existing = decoded.get(file);
  if (existing) return existing;
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.alt = '';
  image.src = `/images/environments/${file}.webp`;
  const ready = image.decode()
    .then(() => image)
    .catch(error => {
      if (decoded.get(file) === ready) decoded.delete(file);
      throw error;
    });
  // Only the current and adjacent plates and sprite sheets need to stay decoded.
  if (decoded.size >= 4) decoded.delete(decoded.keys().next().value!);
  decoded.set(file, ready);
  return ready;
}

function layers(name: AnimatedArtwork, small: boolean) {
  const scene = scenes[name];
  return Promise.all([
    scene.plate ? loadArt(`${name}-plate${small ? '.compact' : ''}`) : undefined,
    scene.cels ? loadArt(`${scene.cels}-cels`) : undefined,
  ]);
}

function warmNext(frame: HTMLElement, small: boolean, signal: AbortSignal) {
  if (signal.aborted || isChangingSection() || !canPrefetch()) return;
  const paintings = Array.from(document.querySelectorAll<HTMLElement>('.home-page [data-painting]'));
  const index = paintings.indexOf(frame);
  const next = paintings[index + 1];
  if (index <= 0 || !next) return;
  const name = next.dataset.painting as Artwork;
  const image = next.querySelector('picture img');
  if (image instanceof HTMLImageElement) image.loading = 'eager';
  if (name === 'atelier-book') prepareBook(signal);
  if (name !== 'skill-orbit') void layers(name, small).catch(() => {});
}

export async function animatePainting(frame: HTMLElement, name: AnimatedArtwork, signal: AbortSignal) {
  if (signal.aborted) return;
  const scene = scenes[name];
  const overlay = document.createElement('span');
  overlay.className = 'painting-motion';
  const canvas = document.createElement('canvas');
  const small = matchMedia('(pointer: coarse), (max-width: 48rem)').matches;
  const flatten = small && !!scene.plate && name !== 'project-hangar';
  const compositeBook = flatten && name === 'atelier-book';
  const context = canvas.getContext('2d', { alpha: !flatten });
  if (!context) return;
  const ctx = context;
  const original = frame.querySelector('picture img') as HTMLImageElement;

  // Keep the original illustration visible until every layer has decoded.
  const [plate, cels] = await layers(name, small);
  if (compositeBook) await original.decode();
  if (signal.aborted) return;
  const assets = { plate, cels };
  if (plate) {
    plate.removeAttribute('style');
    if (!compositeBook) overlay.append(plate);
  }
  overlay.append(canvas);
  frame.append(overlay);

  const limited = (navigator.hardwareConcurrency || 4) <= 4;
  const budget = limited ? 260000 : small ? 420000 : 950000;
  const baseDensity = small ? (scene.cels === 'train' || compositeBook ? 1 : 1.25) : 1.6;
  let densityLimit = baseDensity;
  let fps = limited ? 24 : 60;
  let nextFrame = 0;
  let nextPaint = performance.now();
  let last = nextPaint;
  let elapsed = 0;
  let drawable = false;
  let sampleStart = last;
  let samples = 0;
  let stable = 0;
  let slow = 0;
  let nextResize = last + 2400;
  let backdrop: HTMLCanvasElement | undefined;
  let bookOpen: HTMLCanvasElement | undefined;
  let lastSize = '';

  function resize() {
    const width = frame.clientWidth;
    const height = frame.clientHeight;
    const size = `${width}:${height}:${densityLimit}:${devicePixelRatio}`;
    if (size === lastSize) return;
    lastSize = size;
    const scale = Math.max(width / 1672, height / 941);
    const [fx, fy] = getComputedStyle(original).objectPosition.split(' ').map(parseFloat);
    const originX = ((width - scale * 1672) * fx) / 100;
    const originY = ((height - scale * 941) * fy) / 100;
    const [x0, y0, x1, y1] = scene.bounds;
    const left = Math.max(0, Math.floor(originX + x0 * scale));
    const top = Math.max(0, Math.floor(originY + y0 * scale));
    const w = Math.ceil(Math.min(width, originX + x1 * scale)) - left;
    const h = Math.ceil(Math.min(height, originY + y1 * scale)) - top;
    drawable = w > 0 && h > 0;
    canvas.hidden = !drawable;
    if (!drawable) {
      frame.style.removeProperty('--static-crop');
      plate?.style.removeProperty('clip-path');
      return;
    }
    const density = Math.min(devicePixelRatio, densityLimit, Math.sqrt(budget / (w * h)));
    const pixelWidth = Math.ceil(w * density);
    const pixelHeight = Math.ceil(h * density);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    Object.assign(canvas.style, {
      left: left + 'px',
      top: top + 'px',
      width: w + 'px',
      height: h + 'px',
    });
    ctx.setTransform(scale * density, 0, 0, scale * density, (originX - left) * density, (originY - top) * density);
    if (flatten && plate) {
      // Rasterize the visible crop once. WebKit can copy it at 1:1 instead
      // of scaling and blending the images below every moving pixel.
      const crop = (image: HTMLImageElement) => {
        const layer = document.createElement('canvas');
        layer.width = pixelWidth;
        layer.height = pixelHeight;
        const brush = layer.getContext('2d', { alpha: false });
        if (!brush) throw new Error('Canvas unavailable');
        brush.setTransform(ctx.getTransform());
        brush.drawImage(image, 0, 0, 1672, 941);
        return layer;
      };
      backdrop = crop(plate);
      if (compositeBook) bookOpen = crop(original);
      // Exclude the opaque canvas footprint from the static image layer.
      // This avoids paying to rescale the same part of the image twice.
      const right = left + w;
      const bottom = top + h;
      const outside = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0,
        ${left}px ${top}px, ${right}px ${top}px, ${right}px ${bottom}px, ${left}px ${bottom}px, ${left}px ${top}px)`;
      if (compositeBook) frame.style.setProperty('--static-crop', outside);
      else plate.style.clipPath = outside;
    }
  }

  function paint() {
    if (!drawable) return;
    ctx.clearRect(0, 0, 1672, 941);
    if (backdrop) {
      ctx.save();
      ctx.resetTransform();
      ctx.drawImage(bookOpen && isBookOpen(elapsed) ? bookOpen : backdrop, 0, 0);
      ctx.restore();
    }
    ctx.save();
    scene.draw(ctx, elapsed, assets);
    ctx.restore();
  }

  function tick(now: number) {
    nextFrame = requestAnimationFrame(tick);
    if (isChangingSection() || !drawable) {
      sampleStart = last = nextPaint = now;
      samples = 0;
      return;
    }
    // Ignore the initial texture upload and short drops while a 3D scene
    // mounts. Reallocating the canvas during that burst adds another stall.
    samples++;
    const duration = now - sampleStart;
    if (duration >= 600) {
      const hz = samples * 1000 / duration;
      stable = hz >= 52 ? stable + 1 : 0;
      slow = hz < 30 ? slow + 1 : 0;
      const previous = densityLimit;
      if (slow >= 3 && now >= nextResize) {
        fps = 24;
        densityLimit = Math.max(.85, densityLimit - .2);
        slow = 0;
      } else if (!limited && hz >= 35) {
        fps = 60;
      }
      if (stable >= 4 && now >= nextResize) {
        densityLimit = Math.min(baseDensity, densityLimit + .1);
      }
      if (previous !== densityLimit) {
        resize();
        nextPaint = now;
        nextResize = now + 3000;
      }
      sampleStart = now;
      samples = 0;
    }
    if (now + 1 >= nextPaint) {
      const interval = 1000 / fps;
      elapsed += Math.min((now - last) / 1000, 0.1);
      last = now;
      // Advance past missed deadlines while retaining the fractional remainder.
      nextPaint += interval * (1 + Math.floor((now + 1 - nextPaint) / interval));
      paint();
    }
  }

  function stop() {
    cancelAnimationFrame(nextFrame);
    window.clearTimeout(warmup);
    observer.disconnect();
    overlay.remove();
    frame.style.removeProperty('--static-crop');
    delete frame.dataset.plateReady;
  }

  const observer = new ResizeObserver(() => {
    try {
      resize();
    } catch {
      // Fall back to the full illustration if rotation exceeds the canvas memory limit.
      stop();
    }
  });
  const warmup = window.setTimeout(() => warmNext(frame, small, signal), 800);
  signal.addEventListener('abort', stop, { once: true });
  resize();
  paint();
  observer.observe(frame);
  if (scene.plate && !compositeBook) {
    const fade = overlay.animate({ opacity: [0, 1] }, { duration: 230 });
    fade.onfinish = () => {
      if (overlay.isConnected && name !== 'atelier-book') frame.dataset.plateReady = '';
    };
  }
  nextFrame = requestAnimationFrame(tick);
}
