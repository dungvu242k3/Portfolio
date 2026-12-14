export type Brush = CanvasRenderingContext2D;
export type Point = [number, number];
export type PaintingAssets = { plate?: HTMLImageElement; cels?: HTMLImageElement };
export type Painter = (ctx: Brush, seconds: number, assets: PaintingAssets) => void;
export const tau = 2 * Math.PI;

export function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export function ellipse(ctx: Brush, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, tau);
  ctx.fill();
}

const lights = new Map<string, HTMLCanvasElement>();

export function glow(ctx: Brush, x: number, y: number, radius: number, color: string) {
  if (radius <= 0) return;
  let sprite = lights.get(color);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const brush = sprite.getContext('2d');
    if (!brush) return;
    const light = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + '00');
    brush.fillStyle = light;
    brush.fillRect(0, 0, 96, 96);
    lights.set(color, sprite);
  }
  ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
}

export function polygon(ctx: Brush, color: string | CanvasGradient, ...points: Point[]) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx: Brush, color: string, width: number, ...points: Point[]) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

export function spark(ctx: Brush, x: number, y: number, r: number, color = '#ffda87') {
  glow(ctx, x, y, r * 2.4, color + '72');
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r * 0.74, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r * 0.74, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = color;
  ctx.fill();
}
