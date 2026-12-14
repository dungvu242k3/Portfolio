import { ellipse, glow, line, spark, tau, type Brush, type Point } from './illustration';

export function archive(ctx: Brush, time: number) {
  // A pulse crosses the brass pneumatic tubes, then the receiving valve lights up.
  const conduit: Point[] = [
    [354, 101],
    [423, 101],
    [505, 139],
    [569, 82],
    [673, 95],
    [748, 175],
    [825, 72],
    [1037, 60],
    [1097, 30],
  ];
  const progress = (time * 0.32) % 1;
  for (let i = 0; i < 14; i++) {
    const position = ((progress - i * 0.006 + 1) % 1) * (conduit.length - 1);
    const segment = Math.floor(position);
    const fraction = position - segment;
    const [x, y] = conduit[segment];
    const [endX, endY] = conduit[segment + 1];
    const px = x + (endX - x) * fraction;
    const py = y + (endY - y) * fraction;
    glow(ctx, px, py, 25 - i, '#62eaff4a');
    ellipse(ctx, px, py, 7 - i * 0.42, 7 - i * 0.42, '#b4faff');
  }
  glow(ctx, 1560, 211, 110 * (0.5 + 0.48 * Math.cos(progress * tau)), '#ffab3bba');
  for (let i = 0; i < 6; i++) {
    const x = 612 + i * 105;
    const phase = (time * 0.62 + i * 0.23) % 1;
    glow(ctx, x, 298 + 311 * phase, 18, '#8dc8ff7a');
    ellipse(ctx, x, 298 + 311 * phase, 3, 6, '#bde3ff');
  }
}

export function greenhouse(ctx: Brush, time: number) {
  for (let i = 0; i < 27; i++) {
    const phase = (i * 0.618 + time * (0.054 + (i % 5) * 0.009)) % 1;
    const x = 138 + ((i * 141) % 1370) + 66 * Math.sin(i + phase * tau);
    const y = 867 - 813 * phase;
    ctx.save();
    ctx.globalAlpha = Math.sin(phase * Math.PI);
    ctx.translate(x, y);
    ctx.rotate(0.9 * Math.sin(i + time));
    const size = 5 + (i % 7);
    glow(ctx, 0, 0, size * 4, '#6fffcb56');
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * 0.84);
      ellipse(ctx, 0, -size, size * 0.36, size, '#91ffda');
      ctx.restore();
    }
    line(ctx, '#cffbca', 1.7, [0, -size], [0, size]);
    ctx.restore();
  }
}

export function relay(ctx: Brush, time: number) {
  for (const side of [0, 1]) {
    const start = side ? 1517 : 151;
    const phase = (time * 0.36 + side * 0.5) % 1;
    for (let i = 0; i < 3; i++) {
      const r = (phase + i * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = 1 - r;
      ctx.beginPath();
      ctx.arc(start, side ? 163 : 96, 150 * r, 0, tau);
      ctx.strokeStyle = '#92efff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 32; i++) {
      const p = (phase + 1 - i * 0.004) % 1;
      const u = side ? 1 - p : p;
      const x = 151 + u * 1366;
      const y = 161 + 18 * u - 389 * u * (1 - u);
      const color = side ? '#ffd689' : '#84f6ff';
      ellipse(ctx, x, y, 7 - i * 0.2, 7 - i * 0.2, color);
      if (!i) spark(ctx, x, y, 20, color);
    }
  }
}

export function junction(ctx: Brush, time: number) {
  for (let i = 0; i < 11; i++) {
    const p = (time * 0.117 + i * 0.309) % 1;
    const amber = i % 2 === 0;
    const color = amber ? '#ffca73' : '#79f3ff';
    for (let j = 0; j < 19; j++) {
      const u = (1 + p - j * 0.002) % 1;
      const x = amber ? 1660 - 1340 * u : 191 + 1330 * u;
      const y = amber ? 119 + 800 * u - 110 * Math.sin(u * tau) : 290 + 610 * u - 128 * Math.sin(u * Math.PI);
      const size = 5 - j * 0.24;
      ellipse(ctx, x, y, size * 1.5, size, color);
      if (!j) glow(ctx, x, y, 31, color + 'b3');
    }
  }
}
