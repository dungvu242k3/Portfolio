import { ellipse, glow, line, polygon, smooth, spark, tau, type Brush, type Point } from './illustration';

function courier(ctx: Brush, t: number, amber: boolean) {
  const bright = amber ? '#fff3af' : '#bffffb';
  const middle = amber ? '#ffbc49' : '#36eced';
  const dark = amber ? '#c35823' : '#0086ad';
  const phase = t * 0.8 + (amber ? 0 : Math.PI);
  const x = 440 - 192 * Math.cos(phase);
  const y = 381 - 94 * Math.sin(phase) + Math.sin(t * 3) * 12;
  const depth = 0.88 + 0.18 * Math.sin(phase);
  const flap = Math.sin(t * 6.5 + (amber ? 0 : 0.86));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(depth, depth);
  ctx.rotate(-0.19 * Math.sin(phase + 0.5));
  // Bank around each end of the orbit, showing the near and far wing in turn.
  const facing = Math.tanh(3.8 * Math.sin(phase));
  const spread = Math.sqrt(1 - facing * facing);
  glow(ctx, 0, -15, 136, middle + '41');
  for (const side of [-1, 1]) {
    if (side === 1) {
      ctx.save();
      ctx.scale(facing, 1);
      polygon(ctx, dark, [-10, 12], [-91, 58], [-55, 12], [-121, 17], [-33, -6]);
      polygon(ctx, middle, [-4, -9], [-88, -7], [-42, 14], [23, 26], [66, -28]);
      polygon(ctx, bright, [-32, -5], [65, -28], [22, 5]);
      polygon(ctx, bright, [11, -3], [62, -52], [86, -42], [56, -39]);
      polygon(ctx, middle, [62, -52], [58, -28], [25, 19], [8, -3]);
      polygon(ctx, dark, [62, -52], [86, -42], [66, -42]);
      ellipse(ctx, 60, -43, 2.5, 2.5, '#10213d');
      ctx.restore();
      const breadth = 18 * spread;
      polygon(ctx, middle, [-breadth, -17], [0, -46], [breadth, -17], [0, 23]);
      polygon(ctx, bright, [0, -46], [breadth, -17], [0, 14]);
    }
    const lift = Math.sin(t * 6.5 + (amber ? 0 : 0.86) - side * 0.23);
    const reach = side * Math.cos(lift * 0.85) * spread;
    const elbow: Point = [(-30 + side * 25) * facing + reach * 72, -29 - lift * 47];
    const tip: Point = [elbow[0] + (-62 + side * 30) * facing + reach * 81, -54 - lift * 68 - flap * 19];
    const fold: Point = [tip[0] + 10 * facing - reach * 33, tip[1] + 42 - 23 * (1 - lift)];
    const root: Point = [-49 * facing + 12 * reach, 5];
    polygon(ctx, side > 0 ? middle : dark, [4, 0], elbow, tip, fold, root);
    polygon(ctx, bright, [1, -3], elbow, tip);
    polygon(ctx, dark, [-12 * facing, 0], fold, root);
    polygon(ctx, middle, [-15 * facing, -2], [fold[0] - 24 * facing, fold[1] + 15], root);
    line(ctx, bright, 1.5, [2, 0], tip);
  }
  ctx.translate(-18 * facing, 40);
  ctx.rotate(0.22 * Math.sin(t * 3));
  polygon(ctx, middle, [-23, -12], [23, -12], [23, 15], [-23, 15]);
  polygon(ctx, bright, [-23, -12], [0, 6], [23, -12]);
  line(ctx, dark, 1, [-23, -12], [0, 6], [23, -12]);
  ctx.restore();
}

export function messengers(ctx: Brush, time: number) {
  const t = time + 0.45;
  for (const amber of [true, false]) {
    for (let i = 0; i < 26; i++) {
      const age = i / 26;
      const phase = (t - age * 1.5) * 0.8 + (amber ? 0 : Math.PI);
      const x = 440 - 192 * Math.cos(phase);
      const y = 385 - 94 * Math.sin(phase) + age * 16 * Math.cos(7 * i);
      ellipse(ctx, x, y, 2.9 - age * 2, 2.9 - age * 2, amber ? '#ffcd73bf' : '#82f8ffbf');
    }
    courier(ctx, t, amber);
  }
}

// A leaf is a curved surface around the binding. The outer edge sweeps a
// semicircle and the middle lags behind, like a sheet being turned by hand.
function leaf(ctx: Brush, angle: number, radius: number, bend: number, color: string, thickness: number) {
  const edge = Math.cos(angle) * radius;
  const lift = -Math.sin(angle) * radius * 0.86;
  const bow = -bend - Math.sin(angle) * 15;
  const gradient = ctx.createLinearGradient(0, 0, edge, lift);
  gradient.addColorStop(0, '#c5864b');
  gradient.addColorStop(0.16, '#ffdf9b');
  gradient.addColorStop(0.52, color);
  gradient.addColorStop(1, '#ffe2ab');
  const surface = (drop: number) => {
    ctx.beginPath();
    ctx.moveTo(0, drop);
    ctx.bezierCurveTo(edge * 0.3, lift * 0.3 + bow + drop, edge * 0.64, lift * 0.8 + bow + drop, edge, lift + drop);
    ctx.lineTo(edge * 0.77 + 32, lift * 0.88 - 130 + drop);
    ctx.bezierCurveTo(
      edge * 0.53 + 32,
      lift * 0.6 - 130 + bow + drop,
      edge * 0.24 + 32,
      lift * 0.23 - 130 + bow + drop,
      32,
      -130 + drop,
    );
    ctx.closePath();
  };
  if (thickness) {
    surface(thickness + 11);
    ctx.fillStyle = '#153765';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#e2a04e';
    ctx.stroke();
    for (let i = thickness; i > 0; i -= 3) {
      surface(i);
      ctx.fillStyle = i % 2 ? '#ae8067' : '#e0b891';
      ctx.fill();
    }
  }
  surface(0);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#fff3c9';
  ctx.stroke();
}

export function storybook(ctx: Brush, time: number) {
  const beat = time % 11;
  const open = smooth(beat / 1.85) * smooth((11 - beat) / 1.3);
  const tilt = 0.12 + 1.36 * (1 - open);
  const rise = Math.sin(time * 1.65) * 9;
  const magic = smooth((beat - 1.1) / 1.75) * smooth((9.8 - beat) / 1.3);
  ellipse(ctx, 1190, 673, 176 + rise, 12, '#59321454');
  glow(ctx, 1190, 490, 285, '#ffb65352');
  ctx.save();
  ctx.translate(1178, 559 + rise);
  ctx.rotate(0.048 * Math.sin(time * 0.97));
  leaf(ctx, Math.PI - tilt, 302, 48, '#fff8de', 36);
  leaf(ctx, tilt, 302, 48, '#fff8de', 36);
  for (let i = 0; i < 4; i++) {
    const turn = smooth(((beat + i * 0.34) % 2.7) / 1.65);
    const angle = tilt + turn * (Math.PI - 2 * tilt);
    leaf(ctx, angle, 288 - 5 * i, 48 + 24 * Math.sin(turn * Math.PI), '#fffbea', 0);
  }
  glow(ctx, 14, -96, 148, '#fff0ab9a');
  ctx.restore();
  if (!magic) return;
  ctx.save();
  ctx.globalAlpha = magic;
  const step = (i: number): Point => [1194 + 15 * i + 43 * Math.sin(i * 0.61), 439 - i * 24 + rise * 0.35];
  for (let i = 0; i < 14; i++) {
    const [x, y] = step(i);
    const width = (88 - i * 4) * smooth(magic * 17 - i);
    if (!width) continue;
    glow(ctx, x, y, width * 0.9, '#75ddff4a');
    polygon(ctx, '#ffb956', [x - width, y], [x + width, y], [x + width, y + 5], [x - width, y + 5]);
    polygon(ctx, '#fff6cf', [x - width, y], [x + width, y], [x + width + 12, y - 10], [x - width + 12, y - 10]);
  }
  if (magic > 0.84) spark(ctx, 1430, 94, (magic - 0.84) * 190 + Math.sin(time * 4) * 4);
  for (let i = 0; i < 3; i++) {
    const a = time * 0.93 + (i * tau) / 3;
    ctx.save();
    ctx.translate(1204 + Math.cos(a) * 245, 300 + Math.sin(2 * a) * 82);
    ctx.rotate(0.43 * Math.cos(2 * a));
    ctx.scale(0.7 + 0.3 * Math.sin(a), 1);
    ctx.fillStyle = '#ffe9c4';
    ctx.beginPath();
    ctx.roundRect(-29, -18, 58, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#cc9043';
    ctx.lineWidth = 2;
    ctx.strokeRect(-25, -14, 50, 28);
    spark(ctx, 0, 0, 10, '#d68a33');
    ctx.restore();
  }
  for (let i = 0; i < 34; i++) {
    const u = (time * 0.14 + i * 0.618) % 1;
    const a = u * tau + i;
    const x = 1200 + Math.cos(a) * (220 - u * 91) + 112 * u;
    const y = 515 - u * 420;
    spark(ctx, x, y, (2 + (i % 6)) * Math.sin(Math.PI * u), i % 2 ? '#fff6bb' : '#9feaff');
  }
  ctx.restore();
}
