import { ellipse, glow, line, polygon, smooth, type Brush, type Painter } from './illustration';

// The third coordinate describes the apparent scale along the painted rails.
type Station = [x: number, y: number, scale: number];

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
      distance += Math.hypot(point[0] - previous[0], point[1] - previous[1]) / point[2];
      while (samples.length <= distance) samples.push(point);
      previous = point;
    }
  }
  return samples;
}

function carriage(ctx: Brush, engine: boolean, gold: boolean, time: number) {
  const paint = ctx.createLinearGradient(0, -44, 0, -4);
  paint.addColorStop(0, gold ? '#ffc557' : '#3578a0');
  paint.addColorStop(0.32, gold ? '#bf6520' : '#103956');
  paint.addColorStop(1, gold ? '#753318' : '#08152a');
  ctx.fillStyle = '#071326';
  ctx.fillRect(-37, -10, 74, 7);
  for (const x of [-23, -9, 17, 27]) {
    ellipse(ctx, x, -6, 6, 6, '#08162a');
    ellipse(ctx, x, -6, 4, 4, '#966344');
    ellipse(ctx, x + Math.cos(time * 16) * 2, -6 + Math.sin(time * 16) * 2, 1.3, 1.3, '#f2c273');
  }
  const end = engine ? -3 : 32;
  ctx.fillStyle = paint;
  ctx.fillRect(-33, -42, end + 33, 32);
  polygon(ctx, '#416483', [-36, -43], [-28, -50], [end + 9, -50], [end + 3, -43]);
  line(ctx, '#82bfe3', 1.7, [-36, -43], [-28, -50], [end + 9, -50]);
  line(ctx, '#ffbd62', 2, [-33, -14], [end, -14]);
  for (let x = -28; x < end - 6; x += 11) {
    glow(ctx, x + 4, -29, 15, '#ff941c87');
    ctx.fillStyle = '#ffe59a';
    ctx.fillRect(x, -36, 7, 15);
    ctx.fillStyle = '#f59c38';
    ctx.fillRect(x, -26, 7, 5);
  }
  if (!engine) {
    polygon(ctx, '#17314b', [end, -42], [end + 7, -49], [end + 7, -16], [end, -10]);
    return;
  }
  ctx.fillStyle = paint;
  ctx.fillRect(-6, -33, 36, 23);
  ctx.fillStyle = '#17263a';
  ctx.fillRect(12, -47, 9, 16);
  ctx.fillRect(9, -49, 15, 6);
  line(ctx, '#ffc76b', 2, [-4, -32], [29, -32]);
  line(ctx, '#f5ad4c', 3, [2, -32], [2, -12]);
  ellipse(ctx, 30, -22, 10, 14, '#e5912a');
  ellipse(ctx, 31, -22, 8, 11, '#263448');
  glow(ctx, 35, -22, 58, '#ff9d17c9');
  ellipse(ctx, 34, -22, 6, 7, '#fffee2');
  polygon(ctx, '#ffd17955', [36, -24], [111, -10], [97, 8], [36, -19]);
}

function train(points: Station[], count: number, speed: number, offset: number): Painter {
  const route = rails(points);
  const gold = points === arcade;
  const spacing = 72;
  const interval = gold ? 1440 : 1920;
  function drawTrain(ctx: Brush, time: number, head: number) {
    for (let i = count - 1; i >= 0; i--) {
      const index = Math.round(head - spacing * i);
      if (index < 0 || index >= route.length) continue;
      const [x, y, scale] = route[index];
      const from = route[Math.max(0, index - 24)];
      const to = route[Math.min(route.length - 1, index + 24)];
      const dx = to[0] - from[0];
      const dy = to[1] - from[1];
      const angle = Math.atan2(dy, dx);
      ctx.save();
      ctx.globalAlpha = smooth(index / 85) * smooth((route.length - index) / 100);
      if (gold) ellipse(ctx, x, y + 5, 45 * scale, 12 * scale, '#ffc36640');
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.transform(Math.cos(angle), Math.sin(angle), 0, 1, 0, 0);
      carriage(ctx, i === 0, gold, time);
      ctx.restore();
      // The end of the coach comes into view when the rails turn towards us.
      if (Math.abs(dy) > Math.abs(dx) * 0.6) {
        const front = Math.sin(angle);
        ctx.save();
        ctx.translate(x + Math.cos(angle) * 29 * scale, y + front * 29 * scale);
        ctx.scale(scale * Math.abs(front), scale);
        ellipse(ctx, 0, -18, 12, 14, gold ? '#e89a32' : '#234164');
        ellipse(ctx, 0, -18, 9, 11, '#14243a');
        if (!i) {
          glow(ctx, 0, -18, 46, '#ffba48c9');
          ellipse(ctx, 0, -18, 6, 6, '#fff5cc');
        }
        ctx.restore();
      }
    }
    for (let i = 0; i < 10; i++) {
      const age = (time + i * 0.14) % 1.4;
      const point = route[Math.round(head - speed * age + 15)];
      if (!point) continue;
      const [x, y, size] = point;
      ctx.save();
      ctx.globalAlpha = 0.34 * (1 - age / 1.4);
      const r = (8 + age * 24) * size;
      ellipse(ctx, x + age * 14, y - size * (50 + age * 48), r * 1.3, r, '#bcdcf5');
      ctx.restore();
    }
  }
  return (ctx, time) => {
    const first = (time * speed + route.length * offset) % interval;
    for (let head = first; head < route.length + count * spacing; head += interval) {
      drawTrain(ctx, time, head);
    }
  };
}

export const bridgeTrain = train(viaduct, 10, 190, 0.64);
export const trackingTrain = train(arcade, 4, 178, 0.73);
