import { ellipse, glow, line, spark, tau, type Brush } from './illustration';
import { observatory } from './paint-landscapes';

export const skillStep = tau / 8;
const globeRadius = 100;
const gold = '#ffd28a';
const ice = '#90edff';
const tilt = -0.22;
const sinTilt = Math.sin(tilt);
const cosTilt = Math.cos(tilt);

// Orthographic projection. The stars, meridians and hit targets share an axis.
function spherePoint(longitude: number, latitude: number) {
  const radius = Math.cos(latitude);
  return {
    x: radius * Math.sin(longitude),
    y: -Math.sin(latitude),
    z: radius * Math.cos(longitude),
  };
}

type Point3D = ReturnType<typeof spherePoint>;

// Apply the same two-axis rotation to the globe's grid, stars and buttons.
function projection(yaw: number, pitch: number) {
  const sy = Math.sin(yaw),
    cy = Math.cos(yaw);
  const sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  return (point: Point3D) => {
    const x = point.x * cy + point.z * sy;
    const depth = point.z * cy - point.x * sy;
    const y = point.y * cp + depth * sp;
    return {
      x: x * cosTilt - y * sinTilt,
      y: x * sinTilt + y * cosTilt,
      z: depth * cp - point.y * sp,
    };
  };
}

function glass(ctx: Brush) {
  glow(ctx, 0, 0, 120, '#008cffa8');
  const face = ctx.createRadialGradient(-42, -58, 0, 0, 0, 102);
  face.addColorStop(0, '#25699a');
  face.addColorStop(0.36, '#103e71');
  face.addColorStop(0.75, '#071c42');
  face.addColorStop(0.91, '#0d3862');
  face.addColorStop(0.977, '#237cb0');
  face.addColorStop(1, '#a6f5ff');
  ellipse(ctx, 0, 0, globeRadius, globeRadius, face);
  ctx.save();
  ctx.clip();
  glow(ctx, -63, -81, 82, '#52e3ff99');
  glow(ctx, 54, 73, 72, '#556bff66');
  ctx.restore();
  ctx.lineWidth = 0.75;
  ctx.strokeStyle = '#92e8ffe6';
  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, tau);
  ctx.stroke();
  ctx.strokeStyle = '#dcfbff';
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.arc(0, 0, 99, 3.57, 4.59);
  ctx.stroke();
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(sign, sign);
    line(ctx, '#ecc078', 1, [-23, -104], [23, -104]);
    spark(ctx, 0, -104, 6, gold);
    ctx.restore();
  }
}

const ringAngle = -0.37;
const major = 151;
const minor = 34;

function ring(ctx: Brush, front: boolean) {
  ctx.save();
  ctx.rotate(ringAngle);
  const start = front ? 0 : Math.PI;
  const metal = ctx.createLinearGradient(-major, 0, major, 0);
  metal.addColorStop(0, '#c1803e');
  metal.addColorStop(0.16, '#ffeabc');
  metal.addColorStop(0.39, '#b87737');
  metal.addColorStop(0.65, '#ffdfa2');
  metal.addColorStop(0.9, '#d59047');
  metal.addColorStop(1, '#ffeeca');
  ctx.beginPath();
  ctx.ellipse(0, 0, major, minor, 0, start, start + Math.PI);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = metal;
  ctx.stroke();
  for (let i = 0; i < 60; i++) {
    const t = start + (i * Math.PI) / 60;
    const length = i % 5 === 0 ? 5 : 2;
    const x = major * Math.cos(t);
    const y = minor * Math.sin(t);
    line(
      ctx,
      '#ffdf9cba',
      0.6,
      [x * 1.025, y * 1.025],
      [x * (1.025 + length / major), y * (1.025 + length / major)],
    );
  }
  ctx.restore();
}

function satellites(ctx: Brush, time: number, front: boolean) {
  ctx.save();
  ctx.rotate(ringAngle);
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.49 + (i * tau) / 3) % tau;
    if (t < Math.PI !== front) continue;
    const x = major * Math.cos(t);
    const y = minor * Math.sin(t);
    glow(ctx, x, y, 13, '#ffac2eaf');
    ellipse(ctx, x, y, 2.8, 2.8, gold);
    ellipse(ctx, x - 0.6, y - 0.7, 1.2, 1.2, '#fffbe3');
  }
  ctx.restore();
}

const stars = Array.from({ length: 216 }, (_, i) =>
  spherePoint(i * 2.39996 + 0.09 * Math.sin(i * 8.65), Math.asin((i + 0.5) / 108 - 1)),
);

const grid = [
  ...Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 49 }, (_, j) => spherePoint((i * Math.PI) / 10, (j * tau) / 48)),
  ),
  ...Array.from({ length: 9 }, (_, i) =>
    Array.from({ length: 49 }, (_, j) => spherePoint((j * tau) / 48, ((i - 4) * Math.PI) / 10)),
  ),
];

function starField(ctx: Brush, project: ReturnType<typeof projection>, time: number) {
  ctx.strokeStyle = '#7fdef44d';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  for (const arc of grid) {
    let drawing = false;
    for (const point of arc) {
      const { x, y, z } = project(point);
      if (z >= 0) {
        if (drawing) ctx.lineTo(99 * x, 99 * y);
        else ctx.moveTo(99 * x, 99 * y);
      }
      drawing = z >= 0;
    }
  }
  ctx.stroke();
  const points = stars.map(project);
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.z <= 0) continue;
    const x = p.x * 98,
      y = p.y * 98;
    const warm = i % 5 === 0;
    ctx.globalAlpha = Math.min(1, p.z * 4) * (0.78 + 0.22 * Math.sin(time * 1.9 + i));
    const next = points[i + 13];
    if (next && next.z > 0 && i % 3 !== 0) {
      line(ctx, '#9ce7ff61', 0.5, [x, y], [next.x * 98, next.y * 98]);
    }
    if (i % 7 === 0) spark(ctx, x, y, 3.1, warm ? gold : ice);
    else ellipse(ctx, x, y, 0.85, 0.85, warm ? gold : ice);
  }
  ctx.globalAlpha = 1;
}

export function createGlobe(stage: HTMLElement, canvas: HTMLCanvasElement,
  points: readonly { longitude: number; latitude: number }[]) {
  const buttons = Array.from(stage.querySelectorAll<HTMLButtonElement>('.orbit-node'));
  const ctx = canvas.getContext('2d');
  const fixed = document.createElement('canvas');
  const surface = fixed.getContext('2d');
  const foreground = document.createElement('canvas');
  const rim = foreground.getContext('2d');
  let width = 0;
  let height = 0;
  let unit = 1;
  let nodeSize = 0;

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    unit = Math.min(width / 300, height / 249);
    stage.style.setProperty('--globe-diameter', `${2 * globeRadius * unit}px`);
    nodeSize = Math.max(42, Math.min(60, 31 * unit));
    stage.style.setProperty('--node-size', `${nodeSize}px`);
    const density = Math.min(window.devicePixelRatio, width < 470 ? 1.25 : 1.6);
    const scale = density * unit;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx?.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    if (surface && rim) {
      for (const layer of [surface, rim]) {
        layer.canvas.width = Math.ceil(322 * scale);
        layer.canvas.height = Math.ceil(240 * scale);
        layer.setTransform(scale, 0, 0, scale, layer.canvas.width / 2, layer.canvas.height / 2);
      }
      ring(surface, false);
      glass(surface);
      ring(rim, true);
    }
  }

  const anchors = points.map(({ longitude, latitude }) => spherePoint(longitude, latitude));

  function render(angle: number, pitch: number, time: number) {
    const project = projection(angle, pitch);
    if (ctx && surface && rim && unit > 0) {
      ctx.clearRect(-width / unit, -height / unit, (width * 2) / unit, (height * 2) / unit);
      // Draw the observatory and the moving globe together, with a shared clock.
      ctx.save();
      ctx.scale(0.36, 0.36);
      ctx.translate(-1070, -330);
      observatory(ctx, time);
      ctx.restore();
      satellites(ctx, time, false);
      ctx.drawImage(fixed, -161, -120, 322, 240);
      starField(ctx, project, time);
      ctx.drawImage(foreground, -161, -120, 322, 240);
      satellites(ctx, time, true);
      spark(ctx, -70, -70, 6 + Math.cos(time * 2), ice);
      spark(ctx, 86, 51, 4 + Math.sin(time * 2), gold);
    }
    const projected = anchors.map(project);
    for (const [i, button] of buttons.entries()) {
      const p = projected[i];
      const depth = Math.max(0, p.z);
      const visible = depth > .22;
      if (button.dataset.behind !== String(!visible)) {
        button.dataset.behind = String(!visible);
        button.setAttribute('aria-hidden', String(!visible));
        button.tabIndex = visible ? 0 : -1;
      }
      if (!visible) continue;
      const x = p.x * unit * 106;
      const y = p.y * unit * 101 - 6;
      const scale = .59 + depth * .45;
      button.style.transform = `translate3d(calc(-50% + ${x}px),calc(-50% + ${y}px),0) scale(${scale})`;
      button.style.opacity = String(Math.min(1, (depth - .22) * 4));
      button.style.zIndex = String(2 + Math.round(depth * 10));
      // Keep captions clear of neighbouring icons as the globe tilts. Use
      // projected coordinates so dragging never has to measure DOM elements.
      const textY = y + (nodeSize / 2 + 9) * scale;
      const halfWidth = (button.dataset.skill?.length ?? 0) * 4 * scale;
      const caption = String(depth > .44 && !projected.some((other, j) => {
        if (i === j || other.z <= .3) return false;
        const dx = Math.max(0, Math.abs(other.x * unit * 106 - x) - halfWidth);
        const dy = Math.max(0, Math.abs(other.y * unit * 101 - 6 - textY) - 7);
        const radius = nodeSize * (.59 + other.z * .45) / 2;
        return dx * dx + dy * dy < radius * radius;
      }));
      if (button.dataset.caption !== caption) button.dataset.caption = caption;
    }
  }
  return { resize, render };
}
