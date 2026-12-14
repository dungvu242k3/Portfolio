import { ellipse, glow, line, polygon, smooth, spark, tau, type Brush } from './illustration';

export function lake(ctx: Brush, time: number) {
  // Broken reflections under the pagoda, skyline and bridge.
  for (const x of [236, 314, 373, 455, 630, 771, 1042, 1260, 1385]) {
    for (let i = 0; i < 14; i++) {
      const wave = time * 2.7 + x + i * 1.45;
      const y = 568 + 6 * i + Math.sin(wave);
      const size = (13 - i * 0.7) * (0.62 + 0.36 * Math.cos(wave));
      ellipse(ctx, x + 9 * Math.sin(wave * 0.7), y, size, 1.25, '#ffc87aaf');
    }
  }
  const x = 1560 - ((time * 43 + 1040) % 1640);
  const y = 599 + Math.sin(time * 2) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const wake = (time * 24 + i * 16) % 80;
    line(ctx, '#ade5ff88', 1, [20 + wake, 0], [40 + wake, 3 + wake * 0.06]);
  }
  ctx.rotate(Math.sin(time * 1.5) * 0.045);
  polygon(ctx, '#031326', [-44, -11], [43, -10], [31, 0], [-30, 0]);
  polygon(ctx, '#256080', [-24, -12], [-15, -26], [22, -26], [27, -12]);
  line(ctx, '#f2af57', 2, [-41, -10], [39, -10]);
  glow(ctx, -2, -20, 35, '#ffb4399a');
  for (let i = -1; i < 2; i++) {
    ctx.fillStyle = '#ffdb80';
    ctx.fillRect(i * 11 - 3, -23, 7, 9);
    ellipse(ctx, 0, 5 + (i + 1) * 5, 9 + Math.sin(time * 3 + i) * 5, 1.5, '#ffc76fab');
  }
  ctx.restore();
}

export function airship(ctx: Brush, time: number) {
  const drift = time * 0.32;
  const x = 1165 + 118 * Math.cos(drift);
  const y = 166 + 24 * Math.sin(drift * 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.048 * Math.sin(time * 0.8));
  const scale = 0.77 + 0.09 * Math.cos(drift);
  ctx.scale(scale, scale);
  polygon(ctx, '#15517a', [103, -29], [206, -108], [192, -22], [159, 4], [186, 68], [108, 29]);
  line(ctx, '#d19b55', 3, [103, -29], [206, -108], [192, -22]);
  for (const offset of [-1, 1]) {
    line(ctx, '#c4985e', 2, [offset * 122, 23], [offset * 49, 104]);
    line(ctx, '#d7b372', 2, [offset * 64, 37], [offset * 29, 101]);
  }
  const silk = ctx.createLinearGradient(0, -93, 0, 90);
  silk.addColorStop(0, '#53cfff');
  silk.addColorStop(0.22, '#1978a6');
  silk.addColorStop(0.56, '#104378');
  silk.addColorStop(0.86, '#082044');
  silk.addColorStop(1, '#cf8850');
  ellipse(ctx, 0, 0, 183, 87, silk);
  ctx.save();
  ctx.clip();
  for (let i = -2; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-184, 3);
    ctx.bezierCurveTo(-100, i * 46, 84, i * 46, 184, 0);
    ctx.strokeStyle = '#8adffc63';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  for (const a of [-1.9, -1, 0, 1, 1.9]) {
    ctx.beginPath();
    ctx.moveTo(a * 59, -90);
    ctx.bezierCurveTo(a * 86, -26, a * 86, 50, a * 59, 90);
    ctx.strokeStyle = '#dba968b3';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
  polygon(ctx, '#643923', [-92, 94], [75, 94], [51, 129], [-53, 129]);
  polygon(ctx, '#133350', [-66, 98], [-45, 71], [44, 75], [63, 97]);
  line(ctx, '#ffc780', 3, [-92, 94], [75, 94], [51, 129], [-53, 129], [-92, 94]);
  for (let i = -3; i <= 3; i++) {
    glow(ctx, i * 15, 105, 18, '#ffaf3680');
    ellipse(ctx, i * 15, 105, 4, 6, '#ffdc89');
  }
  const spin = Math.sin(time * 22);
  ellipse(ctx, 92, 104, 4, 30 * Math.abs(spin), '#9ee2ffd1');
  line(ctx, '#f4b049', 4, [70, 104], [95, 104]);
  glow(ctx, -182, 0, 21 + 6 * Math.sin(time * 3), '#58e4ff9c');
  ellipse(ctx, -182, 0, 4, 4, '#adffff');
  ctx.restore();
}

function envelope(ctx: Brush, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  glow(ctx, 0, 0, 45, '#ffb74680');
  ctx.fillStyle = '#ffc265';
  ctx.fillRect(-24, -14, 48, 28);
  polygon(ctx, '#ffefc1', [-24, -14], [0, 4], [24, -14]);
  line(ctx, '#ac652f', 1.5, [-24, -14], [0, 4], [24, -14]);
  ctx.restore();
}

export function switchboard(ctx: Brush, time: number) {
  const feed = (time * 0.53) % 1;
  const exit = (time * 0.48) % 1;
  envelope(ctx, 49 + 175 * feed, 681 - 20 * feed, -0.1);
  envelope(ctx, 740 + 169 * Math.sin(exit * 1.57), 674 + 165 * (1 - Math.cos(exit * 1.57)), exit * 1.57);
  for (let i = 0; i < 3; i++) {
    const level = 0.4 + 0.6 * Math.abs(Math.sin(time * 3 + i));
    glow(ctx, 562 + 13 * i, 597, 9 + 12 * level, '#ffa637ad');
  }
  const pulse = (time * 0.68) % 1;
  ctx.save();
  ctx.globalAlpha = Math.sin(pulse * Math.PI);
  ctx.strokeStyle = '#70e5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(303, 420, 77 + pulse * 34, 92 + pulse * 38, -0.22, 0, tau);
  ctx.stroke();
  ctx.restore();
  const angle = 2.8 + Math.sin(time * 3.25) * 0.9;
  line(ctx, '#5e2a16', 4, [470, 592], [470 - 35 * Math.sin(angle), 592 + 35 * Math.cos(angle)]);
}

export function observatory(ctx: Brush, time: number) {
  for (let i = 0; i < 23; i++) {
    const size = 4 + 3.9 * Math.sin(time * 1.9 + i * 8);
    spark(ctx, 710 + ((i * 251) % 743), 68 + ((i * 93) % 290), size, '#aeedff');
  }
  for (const index of [0, 1]) {
    const phase = (time * 0.31 + index * 0.52) % 1;
    const x = 1510 - phase * 880;
    const y = 32 + phase * 354 + index * 42;
    ctx.save();
    ctx.globalAlpha = Math.sin(phase * Math.PI);
    const tail = ctx.createLinearGradient(x, y, x + 130, y - 52);
    tail.addColorStop(0, '#d9fbff');
    tail.addColorStop(1, '#38acff00');
    polygon(ctx, tail, [x, y - 2], [x + 130, y - 52], [x, y + 3]);
    spark(ctx, x, y, 10, '#93f2ff');
    ctx.restore();
  }
}

export function garden(ctx: Brush, time: number) {
  for (let i = 0; i < 23; i++) {
    const x = 75 + ((i * 257) % 875) + 41 * Math.cos(time * 0.67 + i);
    const y = 286 + ((i * 97) % 393) + 35 * Math.sin(time * 0.9 + 2 * i);
    const r = 1.9 + 1.75 * Math.sin(time * 2.1 + i * 7);
    glow(ctx, x, y, r * 6, '#ffd2459c');
    ellipse(ctx, x, y, r, r, '#fff8a9');
  }
  for (let i = 0; i < 8; i++) {
    const phase = (time * 0.14 + i * 0.36) % 1;
    const x = 140 + i * 79 + 65 * Math.sin(phase * tau + i);
    const y = 202 + phase * 508;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i + time * 1.6);
    ctx.globalAlpha = Math.sin(phase * Math.PI);
    ellipse(ctx, 0, 0, 9, 4, '#ffc2bc');
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) {
    const p = (time * 0.34 + i * 0.22) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.75;
    ctx.strokeStyle = '#71d2ef';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(333 + i * 96, 726 + i * 21, p * 71, p * 13, 0, 0, tau);
    ctx.stroke();
    ctx.restore();
  }
}

export function lighthouse(ctx: Brush, time: number) {
  const angle = time * 0.85;
  const beam = Math.cos(angle);
  const intensity = Math.pow(Math.max(0, Math.sin(angle)), 12);
  ctx.save();
  ctx.translate(1311, 137);
  ctx.rotate(0.15 * Math.sin(angle));
  ctx.scale(beam, 1);
  const light = ctx.createLinearGradient(0, 0, 950, 0);
  light.addColorStop(0, '#fff3b9cc');
  light.addColorStop(0.38, '#ffd58965');
  light.addColorStop(1, '#ffe29700');
  polygon(ctx, light, [0, -12], [945, -166], [945, 149], [0, 10]);
  ctx.restore();
  glow(ctx, 1311, 137, 65 + intensity * 169, '#ffd06bd4');
  ellipse(ctx, 1311, 137, 14 + intensity * 9, 13, '#fff7ce');
  for (let i = 0; i < 8; i++) {
    const phase = (time * 0.32 + i / 8) % 1;
    const x = 1160 + 124 * Math.sin(phase * 5);
    const y = 739 - phase * 273;
    spark(ctx, x, y, 8 * smooth(1 - phase));
  }
}
