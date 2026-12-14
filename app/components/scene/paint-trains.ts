import { ellipse, glow, line, polygon, smooth, type Brush, type Painter } from './illustration';

// The third coordinate describes the apparent scale along the painted rails.
type Station = [x: number, y: number, scale: number];
const elevation = 0.46;

const viaduct: Station[] = [
  [655, 280, 0.11],
  [556, 284, 0.14],
  [510, 289, 0.16],
  [498, 295, 0.18],
  [531, 306, 0.21],
  [553, 319, 0.24],
  [531, 334, 0.27],
  [458, 348, 0.32],
  [322, 367, 0.38],
  [173, 391, 0.48],
  [48, 416, 0.57],
  [-85, 443, 0.65],
];
const arcade: Station[] = [
  [940, 471, 0.1],
  [1017, 475, 0.14],
  [1066, 483, 0.19],
  [1032, 491, 0.22],
  [987, 501, 0.26],
  [969, 513, 0.3],
  [1012, 527, 0.34],
  [1122, 542, 0.42],
  [1270, 562, 0.55],
  [1375, 588, 0.66],
  [1421, 623, 0.75],
  [1394, 659, 0.83],
  [1301, 707, 0.96],
  [1198, 757, 1.13],
  [1104, 822, 1.33],
  [1052, 904, 1.58],
  [1031, 1035, 1.85],
];

// Resample once in world distance so coupled cars stay together through bends.
function rails(points: Station[]) {
  const samples: Station[] = [points[0]];
  let distance = 0;
  let previous = points[0];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[i];
    const c = points[i + 1];
    const d = points[Math.min(points.length - 1, i + 2)];
    for (let step = 1; step <= 140; step++) {
      const t = step / 140;
      const value = (k: number) =>
        b[k] +
        0.5 *
          t *
          (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
      const point: Station = [value(0), value(1), value(2)];
      const stepLength = Math.hypot(point[0] - previous[0], (point[1] - previous[1]) / elevation) / point[2];
      distance += stepLength;
      while (samples.length <= distance) {
        const mix = (distance - samples.length) / stepLength;
        samples.push([
          point[0] + (previous[0] - point[0]) * mix,
          point[1] + (previous[1] - point[1]) * mix,
          point[2] + (previous[2] - point[2]) * mix,
        ]);
      }
      previous = point;
    }
  }
  return samples;
}

// Atlas rectangles are in the original artist's 1536 x 1024 sheet.
type Rect = [left: number, top: number, width: number, height: number];
const express = {
  locomotive: [34, 605, 617, 314],
  carriage: [665, 639, 562, 279],
  front: [1266, 601, 226, 318],
} satisfies Record<string, Rect>;
const toy = {
  locomotive: [54, 131, 584, 331],
  carriage: [666, 174, 557, 288],
  front: [1261, 127, 230, 335],
} satisfies Record<string, Rect>;

function texture(ctx: Brush, sheet: HTMLImageElement, rect: Rect, width: number, height: number) {
  const ratio = sheet.naturalWidth / 1536;
  const [x, y, w, h] = rect;
  ctx.drawImage(sheet, x * ratio, y * ratio, w * ratio, h * ratio, -width / 2, -height, width, height);
}

function carriage(ctx: Brush, sheet: HTMLImageElement, engine: boolean, gold: boolean, yaw: number) {
  const art = gold ? toy : express;
  const length = gold ? 87 : 80;
  const height = engine ? (gold ? 50 : 41) : gold ? 45 : 33;
  const width = gold ? 31 : 26;
  const forward = Math.cos(yaw);
  const depth = Math.sin(yaw);
  const side = Math.sign(forward);
  const halfX = (forward * length) / 2;
  const halfY = (depth * elevation * length) / 2;
  const acrossX = (-side * depth * width) / 2;
  const acrossY = (Math.abs(forward) * elevation * width) / 2;

  // Project the roof, side and leading face independently. On tight bends
  // the end of the car takes over as its side turns away from the viewer.
  ellipse(ctx, 0, 0, Math.abs(halfX) + Math.abs(acrossX), 5, '#041124ab');
  if (!engine) {
    const roof = -height + 4;
    polygon(
      ctx,
      '#284660',
      [-halfX - acrossX, roof - halfY - acrossY],
      [halfX - acrossX, roof + halfY - acrossY],
      [halfX + acrossX, roof + halfY + acrossY],
      [-halfX + acrossX, roof - halfY + acrossY],
    );
    line(
      ctx,
      '#77aed3',
      1.3,
      [-halfX - acrossX, roof - halfY - acrossY],
      [halfX - acrossX, roof + halfY - acrossY],
    );
  }

  ctx.save();
  ctx.transform(-forward, -depth * elevation, 0, 1, acrossX, acrossY);
  if (engine && depth > 0) {
    // Hide the side-view lamp behind the boiler face as it turns into view.
    ctx.beginPath();
    ctx.rect(-length / 2 + 6 * smooth(depth * 2), -height, length, height);
    ctx.clip();
  }
  texture(ctx, sheet, engine ? art.locomotive : art.carriage, length, height);
  ctx.restore();

  const end = Math.sign(depth);
  const inset = engine && depth > 0 ? 5 : 0;
  const x = end * halfX - forward * inset;
  const y = end * halfY - depth * elevation * inset;
  ctx.save();
  ctx.transform(Math.abs(depth), -end * forward * elevation, 0, 1, x, y);
  if (engine && depth > 0) {
    texture(ctx, sheet, art.front, width + 3, height);
  } else {
    ctx.fillStyle = gold ? '#a4531c' : '#092339';
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height + 3, width, height - 7, 4);
    ctx.fill();
    ctx.fillStyle = '#ffc56e';
    ctx.fillRect(-width * 0.24, -height * 0.69, width * 0.48, height * 0.28);
    line(ctx, '#85bbe3', 1.2, [-width / 2, -height + 8], [width / 2, -height + 8]);
  }
  ctx.restore();

  if (engine) {
    const lampX = halfX - forward * inset;
    const lampY = halfY - depth * elevation * inset - height * 0.47;
    const beam = ctx.createLinearGradient(lampX, lampY, lampX + forward * 105, lampY + depth * 48 + 16);
    beam.addColorStop(0, '#ffd56c99');
    beam.addColorStop(1, '#ffce6900');
    polygon(
      ctx,
      beam,
      [lampX, lampY - 4],
      [lampX + forward * 128 - 27 * depth, lampY + depth * 60 + 5],
      [lampX + forward * 128 + 27 * depth, lampY + depth * 60 + 29],
      [lampX, lampY + 4],
    );
    glow(ctx, lampX, lampY, 46, '#ffb33590');
    ellipse(ctx, lampX, lampY, 5, 5, '#fffbdc');
  }
}

function train(points: Station[], count: number, speed: number, start: (point: Station) => boolean): Painter {
  const gold = points === arcade;
  const spacing = gold ? 89 : 82;
  let route: Station[];
  let headings: Float32Array;
  // Pack all headings into a single texture to avoid rebinding a separate
  // canvas for each coach on a bend. Only fill cells that actually get used.
  const density = gold ? 1.5 : 1;
  const cell = 104 * density;
  const views = new Set<number>();
  let atlas: Brush | null | undefined;
  function drawCar(ctx: Brush, sheet: HTMLImageElement, yaw: number) {
    if (atlas === undefined) {
      const image = document.createElement('canvas');
      image.width = cell * 12;
      image.height = cell * 8;
      atlas = image.getContext('2d');
    }
    if (!atlas) return carriage(ctx, sheet, false, gold, yaw);
    const view = (Math.round(yaw * 48 / Math.PI) + 96) % 96;
    const left = (view % 12) * cell;
    const top = Math.floor(view / 12) * cell;
    if (!views.has(view)) {
      atlas.setTransform(density, 0, 0, density, left + 52 * density, top + 76 * density);
      carriage(atlas, sheet, false, gold, view * Math.PI / 48);
      views.add(view);
    }
    ctx.drawImage(atlas.canvas, left, top, cell, cell, -52, -76, 104, 104);
  }
  let interval: number;
  let offset: number;
  function prepareTrack() {
    route = rails(points);
    interval = Math.round(route.length * (gold ? 0.52 : 0.62));
    offset = route.findIndex(start);
    headings = new Float32Array(route.length);
    for (let i = 0; i < route.length; i++) {
      const from = route[Math.max(0, Math.floor(i - spacing / 2))];
      const to = route[Math.min(route.length - 1, Math.floor(i + spacing / 2))];
      headings[i] = Math.atan2((to[1] - from[1]) / elevation, to[0] - from[0]);
    }
  }
  function drawTrain(ctx: Brush, sheet: HTMLImageElement, time: number, head: number) {
    for (let i = count - 1; i >= 0; i--) {
      const index = Math.round(head - spacing * i);
      if (index < 0 || index >= route.length) continue;
      const [x, y, scale] = route[index];
      ctx.save();
      ctx.globalAlpha = smooth(index / 85) * smooth((route.length - index) / 95);
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      if (gold) {
        ellipse(ctx, 0, 7, 41, 10, '#ffb34135');
        glow(ctx, 0, 4, 54, '#ffae423d');
      }
      if (i === 0) carriage(ctx, sheet, true, gold, headings[index]);
      else drawCar(ctx, sheet, headings[index]);
      ctx.restore();
    }
    // Each puff rises from where the chimney was when it released the steam.
    for (let i = 0; i < 18; i++) {
      const age = (time + i * 0.093) % 1.674;
      const point = route[Math.round(head - speed * age + 20)];
      if (!point) continue;
      const [x, y, size] = point;
      const radius = (10 + age * 24) * size;
      ctx.save();
      ctx.globalAlpha = 0.52 * (1 - age / 1.674);
      glow(ctx, x + size * (age * 19 + 4 * Math.sin(i * 4)), y - size * (46 + age * 51), radius, '#b8e1f5b0');
      ctx.restore();
    }
  }
  return (ctx, time, { cels }) => {
    if (!cels) return;
    if (!route) prepareTrack();
    const first = (time * speed + offset) % interval;
    for (let head = first; head < route.length + count * spacing; head += interval) {
      drawTrain(ctx, cels, time, head);
    }
  };
}

export const bridgeTrain = train(viaduct, 9, 157, ([x]) => x < 340);
export const trackingTrain = train(arcade, 4, 167, ([, y]) => y > 658);
