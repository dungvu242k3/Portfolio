import { glow, smooth, spark, tau, type Brush, type Painter, type Point } from './illustration';
import { isChangingSection } from './section-motion';

// The poses are registered to the eyes so flapping never shifts the head.
const poses = [
  { eyes: [340, 783, 1227, 1672], y: 188, offset: 0, color: '#ffbe54' },
  { eyes: [109, 553, 992, 1436], y: 628, offset: 443, color: '#58efff' },
];

function flight(t: number, side: number): Point {
  const drift = 0.5 - 0.5 * Math.cos(t * 0.96);
  const x = 451 + side * (94 + drift * 58) + 21 * Math.sin(t * 1.36);
  const y = 383 + 29 * Math.sin(t * 1.2 + side * 0.8) + side * 42 * drift;
  return [x, y];
}

function ribbon(ctx: Brush, t: number, side: number, color: string) {
  // Two light trails intersect between the couriers like the original illustration.
  const trail = (u: number): Point => [
    450 + side * 242 * Math.sin(u),
    429 + side * 65 * Math.sin(2 * u) + 8 * Math.sin(t + u),
  ];
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) ctx.lineTo(...trail((i * Math.PI) / 64));
  ctx.strokeStyle = color + '99';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  for (let i = 0; i < 26; i++) {
    const u = (i * 0.618 + t * 0.17) % 1;
    const [x, y] = trail(u * Math.PI);
    ctx.globalAlpha = Math.sin(u * Math.PI);
    spark(ctx, x + 7 * Math.cos(i * 7), y + 14 * Math.sin(i * 13), 1.4 + (i % 5), color);
  }
  ctx.restore();
}

export const messengers: Painter = (ctx, time, { cels }) => {
  if (!cels) return;
  const ratio = cels.naturalWidth / 1774;
  for (const [index, bird] of poses.entries()) {
    const side = index ? 1 : -1;
    const t = time + index * 0.31;
    ribbon(ctx, t, side, bird.color);
    const [x, y] = flight(t, side);
    const phase = t * tau * 1.5 + 0.42 * Math.sin(t * 2.4);
    const pose = Math.round(1.5 - 1.5 * Math.cos(phase));
    const size = 0.54 + 0.037 * Math.sin(t * 1.25);
    const sourceX = index ? bird.eyes[pose] - 93 : bird.eyes[pose] - 370;
    ctx.save();
    ctx.translate(x, y + 5 * Math.sin(phase - 0.6));
    ctx.rotate(side * (0.08 + 0.13 * Math.sin(t * 1.15)));
    ctx.scale(size, size);
    glow(ctx, 0, 0, 190, bird.color + '49');
    ctx.drawImage(
      cels,
      sourceX * ratio,
      bird.offset * ratio,
      414 * ratio,
      440 * ratio,
      index ? -183 : -280,
      -228,
      414,
      440,
    );
    ctx.restore();
  }
};

// The front and back edges of a sheet share a hinge but flex at different
// rates. Keeping the hinge fixed lines up the final pose with the illustration.
function leaf(ctx: Brush, angle: number, radius: number, bend: number, bound = false, curl = 0) {
  const edge = Math.cos(angle) * radius;
  const lift = -Math.sin(angle) * radius * 0.87;
  const curve = -bend * Math.abs(Math.cos(angle));
  const farEdge = edge * 0.78 + 18 + curl;
  const edgePath = (drop: number) => {
    ctx.moveTo(0, drop);
    ctx.bezierCurveTo(
      edge * 0.32 + curl * 0.24,
      lift * 0.32 + curve + drop,
      edge * 0.69 + curl * 0.6,
      lift * 0.9 + curve + drop,
      edge,
      lift + drop,
    );
  };
  function sheet(drop: number) {
    ctx.beginPath();
    edgePath(drop);
    ctx.quadraticCurveTo(
      (farEdge + edge) * 0.5 + curl * 0.35,
      lift * 0.91 - 58 + drop,
      farEdge,
      lift * 0.84 - 115 + drop,
    );
    ctx.bezierCurveTo(
      edge * 0.53 + 18 + curl * 0.7,
      lift * 0.6 - 115 + curve + drop,
      edge * 0.24 + 18,
      lift * 0.23 - 115 + curve + drop,
      18,
      -115 + drop,
    );
    ctx.closePath();
  }
  if (bound) {
    const leather = ctx.createLinearGradient(0, 0, edge, lift);
    leather.addColorStop(0, '#112143');
    leather.addColorStop(0.34, '#174675');
    leather.addColorStop(0.86, '#09203b');
    leather.addColorStop(1, '#32618c');
    // The underside projects forward from the bottom of the page block.
    ctx.beginPath();
    edgePath(28);
    ctx.lineTo(edge + 11, lift + 66);
    ctx.bezierCurveTo(edge * 0.7 + 9, lift * 0.9 + curve + 66, edge * 0.32 + 7, lift * 0.32 + curve + 66, 7, 66);
    ctx.closePath();
    ctx.fillStyle = leather;
    ctx.fill();
    ctx.strokeStyle = '#e8a64f';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (const inset of [33, 60]) {
      ctx.beginPath();
      ctx.save();
      ctx.translate((inset - 28) * 0.24, 0);
      edgePath(inset);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 1; i < 5; i++) {
      const u = i / 5;
      spark(ctx, edge * u, 44 + lift * u + curve * 3 * u * (1 - u), i === 3 ? 8 : 3);
    }
    sheet(27);
    ctx.fillStyle = '#e6cb9d';
    ctx.fill();
    ctx.beginPath();
    for (let i = 1; i <= 5; i++) edgePath(i * 5.4);
    ctx.lineWidth = 2.7;
    ctx.strokeStyle = '#9b775e';
    ctx.stroke();
  }
  const paper = ctx.createLinearGradient(0, 0, edge, lift);
  paper.addColorStop(0, '#d59759');
  paper.addColorStop(0.13, '#ffedb9');
  paper.addColorStop(0.47, '#fffcf2');
  paper.addColorStop(0.91, '#f3e2bf');
  paper.addColorStop(1, '#fff8e5');
  sheet(0);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#fff5d9';
  ctx.stroke();
}

function turnPage(ctx: Brush, progress: number, open: number) {
  const angle = 0.32 + (1.47 - 0.32) * (1 - open);
  ctx.save();
  ctx.globalAlpha *= smooth(progress * 5) * smooth((1 - progress) * 5);
  ctx.translate(1168, 543);
  const curl = Math.sin(progress * Math.PI);
  leaf(ctx, angle + smooth(progress) * (Math.PI - 2 * angle), 290, 77 + curl * 37, false, 51 * curl);
  ctx.restore();
}

const stair: Point[] = [
  [1165, 483],
  [1175, 369],
  [1280, 324],
  [1376, 262],
  [1383, 215],
  [1326, 159],
  [1356, 129],
  [1427, 85],
];

function illuminate(ctx: Brush, time: number) {
  const phase = (time * 0.32) % 1;
  for (let i = 0; i < 12; i++) {
    const progress = (phase + 1 - i * 0.009) % 1;
    const index = progress * (stair.length - 1);
    const k = Math.floor(index);
    const [x, y] = stair[k];
    const [nx, ny] = stair[k + 1];
    const t = index - k;
    glow(ctx, x + (nx - x) * t, y + (ny - y) * t, 38 - i * 2, '#fff1a661');
  }
  spark(ctx, 1427, 85, 24 + Math.cos(time * 3.1) * 10, '#fff4cc');
  for (let i = 0; i < 28; i++) {
    const u = (time * 0.12 + i * 0.618) % 1;
    const a = u * tau + i;
    const x = 1160 + Math.cos(a) * (226 - u * 82) + 150 * u;
    const y = 515 - u * 438;
    spark(ctx, x, y, (2 + (i % 5)) * Math.sin(Math.PI * u), i % 2 ? '#fff6bb' : '#9feaff');
  }
}

// Reuse the same gilded covers in reverse when closing. The bounded cache
// is populated during idle time or on demand on a direct jump to the book.
const coverCount = 42;
const covers = new Map<number, HTMLCanvasElement>();

function getCover(index: number) {
  const cached = covers.get(index);
  if (cached) return cached;
  const open = index / (coverCount - 1);
  const frame = document.createElement('canvas');
  const scale = matchMedia('(max-width: 48rem)').matches ? .5 : .75;
  frame.width = 688 * scale;
  frame.height = 504 * scale;
  const ctx = frame.getContext('2d');
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.translate(-856, -164);
  ctx.translate(1168, 549 + 28 * (1 - open));
  ctx.rotate(0.11 * (1 - open));
  leaf(ctx, Math.PI - (1.42 - open * 1.21), 271, 63, true);
  leaf(ctx, 1.42 - open * 1.13, 333, 57, true);
  const spine = ctx.createLinearGradient(-20, 0, 26, 0);
  spine.addColorStop(0, '#112039');
  spine.addColorStop(0.5, '#385380');
  spine.addColorStop(1, '#0d2139');
  ctx.fillStyle = spine;
  ctx.beginPath();
  ctx.moveTo(-18, 9);
  ctx.quadraticCurveTo(0, 20, 19, 9);
  ctx.lineTo(28, 54);
  ctx.quadraticCurveTo(6, 81, -12, 54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#eaba69';
  ctx.lineWidth = 2;
  ctx.stroke();
  spark(ctx, 5, 39, 10);
  for (let j = 1; j <= 3; j++) {
    const fan = 1.44 - open * (1.19 - j * 0.105);
    leaf(ctx, Math.PI - fan, 274 - j * 9, 65);
    leaf(ctx, fan + 0.05, 320 - j * 9, 56);
  }
  glow(ctx, 0, -78, 186, '#ffcb6caa');

  covers.set(index, frame);
  return frame;
}

export function prepareBook(signal: AbortSignal) {
  if (covers.size === coverCount) return;
  let index = 0;
  function batch(deadline?: IdleDeadline) {
    if (signal.aborted || isChangingSection()) return;
    // WebKit may lack idle callbacks. Prepare just one pose per frame there.
    const end = Math.min(coverCount, index + (deadline ? 3 : 1));
    while (index < end && (!deadline || deadline.timeRemaining() > 5)) getCover(index++);
    if (index === coverCount) return;
    if (window.requestIdleCallback) window.requestIdleCallback(batch);
    else requestAnimationFrame(() => batch());
  }
  batch();
}

export function isBookOpen(time: number) {
  const beat = time % 13;
  return beat > 1.53 && beat < 11.5;
}

export const storybook: Painter = (ctx, time, { plate }) => {
  if (!plate) return;
  const beat = time % 13;
  const open = smooth(beat / 1.56) * smooth((13 - beat) / 1.42);
  // Let the original painting supply the gilded binding, pages, and spiral
  // staircase during the reading pose, including all its hand-painted light.
  const reading = smooth((beat - 1.53) / 0.69) * smooth((11.5 - beat) / 0.63);
  // Reveal the stairs upwards only after the covers are fully open.
  if (!isBookOpen(time)) {
    if (plate.style.opacity !== '1') plate.style.opacity = '1';
    const frame = getCover(Math.round(open * (coverCount - 1)));
    if (frame) ctx.drawImage(frame, 856, 164, 688, 504);
    else plate.style.opacity = '0';
  } else {
    if (plate.style.opacity !== '0') plate.style.opacity = '0';
    // Crop just the staircase in the canvas instead of changing a full-screen
    // image mask on every frame of the reveal.
    if (reading < 1) {
      const height = (1 - reading) * 337;
      ctx.drawImage(plate, 0, 0, plate.naturalWidth, plate.naturalHeight * height / 941, 0, 0, 1672, height);
    }
    ctx.save();
    ctx.globalAlpha = smooth((beat - 2.22) / 0.45) * smooth((10.87 - beat) / 0.45);
    illuminate(ctx, time);
    ctx.restore();
  }
  const openingLight = Math.max(0, 1 - Math.min(Math.abs(beat - 1.53), Math.abs(beat - 11.5)) / 0.45);
  if (openingLight) {
    ctx.save();
    ctx.globalAlpha = smooth(openingLight);
    glow(ctx, 1170, 447, 360, '#fff1bdcf');
    ctx.restore();
  }
  for (const start of [3.5, 6.7, 7.02, 10.04]) {
    const progress = (beat - start) / 1.34;
    if (progress > 0 && progress < 1) turnPage(ctx, progress, open);
  }
};
