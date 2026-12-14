import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ArrowLeft';
import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { BracketsCurly } from '@phosphor-icons/react/BracketsCurly';
import { Code } from '@phosphor-icons/react/Code';
import { Cpu } from '@phosphor-icons/react/Cpu';
import { Database } from '@phosphor-icons/react/Database';
import { Graph } from '@phosphor-icons/react/Graph';
import { Scan } from '@phosphor-icons/react/Scan';
import { Plus } from '@phosphor-icons/react/Plus';
import type { Locale } from '../content/language';
import { createGlobe, skillStep } from './scene/celestial-globe';
import { tau } from './scene/illustration';
import { isChangingSection, touchesGlobe } from './scene/section-motion';
import './skills-orbit.css';

const icons = [Code, BracketsCurly, Cpu, Scan, Graph, Database];
const colors = ['#99d2f0', '#adc3ff', '#f1bd8a', '#a4dece', '#cdbaf8', '#a9cfef'];
type SkillItem = { label: string; tiles: { label: string; links: ReactNode[] }[] };
type Rotation = { yaw: number; pitch: number };
type Drag = {
  id: number; x: number; y: number; lastX: number; lastY: number;
  t: number; velocity: Rotation; moved: boolean;
};
type Tap = { id: number; x: number; y: number; button: HTMLButtonElement };

const strings = {
  vi: {
    rotateLeft: 'Xoay khối cầu sang trái',
    rotateRight: 'Xoay khối cầu sang phải',
    guide: 'Kéo cầu theo mọi hướng · Vuốt bên ngoài để chuyển màn',
    mouseGuide: 'Giữ chuột trái và kéo hoặc lăn chuột để xoay 360°',
    short: ['Ngôn ngữ', 'Full Stack', 'AI', 'Thị giác', 'LLM', 'Dữ liệu'],
    groups: 'Chọn nhóm kỹ năng',
    guideTiles: 'Mở ô có dấu + để xem nơi đã dùng công nghệ đó.',
  },
  en: {
    rotateLeft: 'Rotate the sphere left',
    rotateRight: 'Rotate the sphere right',
    guide: 'Drag in any direction · Swipe outside to change sections',
    mouseGuide: 'Drag in any direction or scroll over the globe to rotate 360°',
    short: ['Languages', 'Full Stack', 'AI', 'Vision', 'LLM', 'Data'],
    groups: 'Choose a skill group',
    guideTiles: 'Open a tile marked + to see where I used it.',
  },
};

export default function SkillsOrbit({ locale, groups }: { locale: Locale; groups: SkillItem[] }) {
  const t = strings[locale];
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(-skillStep);
  const pitch = useRef(0);
  const velocity = useRef<Rotation>({ yaw: 0, pitch: 0 });
  const target = useRef<Rotation | null>(null);
  const resumeAt = useRef(0);
  const hovering = useRef(false);
  const keyboardFocus = useRef(false);
  const [selected, setSelected] = useState(1);
  const board = useRef<HTMLElement>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const tap = useRef<Tap | null>(null);
  const ignoreClick = useRef(false);

  useEffect(() => {
    const host = stage.current;
    if (!host || !canvas.current) return;
    const globe = createGlobe(host, canvas.current);
    let frame = 0;
    let previous = 0;
    let time = 0;
    let visible = false;
    const interval = 1000 / (navigator.hardwareConcurrency <= 4 ? 24 : 60);

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (now - previous < interval - 1 && !drag.current && target.current === null) return;
      const elapsed = (now - previous) / 1000;
      const dt = Math.min(elapsed, .05);
      previous = now;
      if (isChangingSection()) return;
      time += elapsed;
      if (!drag.current && !tap.current) {
        if (target.current !== null) {
          const yawDelta = target.current.yaw - angle.current;
          const pitchDelta = target.current.pitch - pitch.current;
          const ease = 1 - Math.exp(-14 * dt);
          angle.current += yawDelta * ease;
          pitch.current += pitchDelta * ease;
          if (Math.hypot(yawDelta, pitchDelta) < .002) {
            angle.current = target.current.yaw;
            pitch.current = target.current.pitch;
            target.current = null;
          }
        } else if (Math.hypot(velocity.current.yaw, velocity.current.pitch) > .02) {
          const decay = Math.exp(-7 * dt);
          angle.current += velocity.current.yaw * dt;
          pitch.current += velocity.current.pitch * dt;
          velocity.current.yaw *= decay;
          velocity.current.pitch *= decay;
        } else if (now >= resumeAt.current && !hovering.current && !keyboardFocus.current) {
          angle.current = (angle.current + elapsed * tau / 24) % tau;
        }
      }
      globe.render(angle.current, pitch.current, time);
    }

    function update() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function resize() {
      globe.resize();
      globe.render(angle.current, pitch.current, time);
    }
    function rotateWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      // Consume the wheel here before the home page advances to another section.
      event.preventDefault();
      event.stopPropagation();
      if (drag.current) return;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 32 :
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 100 : 1;
      const steps = Math.max(-1, Math.min(1, delta * units / 100));
      turnTo((target.current?.yaw ?? angle.current) - steps * skillStep);
    }
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    resize();
    size.observe(host);
    view.observe(host);
    host.addEventListener('wheel', rotateWheel, { passive: false });
    document.addEventListener('visibilitychange', update);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      host.removeEventListener('wheel', rotateWheel);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  function hold() {
    velocity.current = { yaw: 0, pitch: 0 };
    target.current = null;
    resumeAt.current = performance.now() + 3500;
  }

  function turnTo(destination: number) {
    hold();
    target.current = { yaw: destination, pitch: Math.round(pitch.current / tau) * tau };
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const origin = event.target as Element;
    if (event.pointerType === 'touch' && !touchesGlobe(event.clientX, event.clientY)) return;
    hold();
    const button = origin.closest('button');
    (button ?? event.currentTarget).setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastY: event.clientY, t: performance.now(),
      velocity: { yaw: 0, pitch: 0 }, moved: false,
    };
  }

  function beginTap(event: PointerEvent<HTMLDivElement>) {
    tap.current = null;
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick.current = false;
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-skill]');
    if (!button || event.pointerType === 'mouse') return;
    hold();
    tap.current = { id: event.pointerId, x: event.clientX, y: event.clientY, button };
  }

  function trackTap(event: PointerEvent<HTMLDivElement>) {
    const start = tap.current;
    if (!start || event.pointerId !== start.id) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
      tap.current = null;
      ignoreClick.current = true;
    }
  }

  function finishTap(event: PointerEvent<HTMLDivElement>) {
    trackTap(event);
    const start = tap.current;
    tap.current = null;
    if (!start || start.id !== event.pointerId || !start.button.contains(event.target as Node)) return;
    // A fling can suppress the compatibility click. Commit on release and
    // consume only this gesture's click, never the next physical press.
    ignoreClick.current = true;
    showSkill(Number(start.button.dataset.skill));
  }

  function clickSkill(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail !== 0 && ignoreClick.current) return;
    showSkill(Number(event.currentTarget.dataset.skill));
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!pointer.moved) {
      const dx = Math.abs(event.clientX - pointer.x);
      const dy = Math.abs(event.clientY - pointer.y);
      if (Math.max(dx, dy) < 5) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      tap.current = null;
      ignoreClick.current = true;
      pointer.moved = true;
      setDragging(true);
    }
    const now = performance.now();
    const diameter = Math.min(event.currentTarget.clientWidth, event.currentTarget.clientHeight);
    const yaw = (event.clientX - pointer.lastX) * tau / diameter;
    const vertical = (event.clientY - pointer.lastY) * tau / diameter;
    const elapsed = Math.max(12, now - pointer.t) / 1000;
    pointer.velocity.yaw = Math.max(-7, Math.min(7, yaw / elapsed));
    pointer.velocity.pitch = Math.max(-7, Math.min(7, vertical / elapsed));
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    pointer.t = now;
    angle.current += yaw;
    pitch.current += vertical;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || event.pointerId !== pointer.id) return;
    drag.current = null;
    setDragging(false);
    if (!pointer.moved) return;
    resumeAt.current = performance.now() + 2200;
    if (event.type === 'pointerup' && performance.now() - pointer.t < 100) {
      velocity.current = pointer.velocity;
    }
  }

  function showSkill(index: number) {
    setSelected(index);
    const aligned = -index * skillStep;
    turnTo(aligned + Math.round((angle.current - aligned) / tau) * tau);
    const panel = board.current;
    if (panel && panel.getBoundingClientRect().top > innerHeight - 160) {
      panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  const SelectedIcon = icons[selected];
  const group = groups[selected];

  return (
    <div className="skills-orbit"
      onPointerDownCapture={beginTap}
      onPointerMoveCapture={trackTap}
      onPointerUp={finishTap}
      onPointerCancel={() => { tap.current = null; }}>
      <div className="orbit-visual">
        <div
          ref={stage}
          className="orbit-stage"
          onFocus={event => { keyboardFocus.current = event.target.matches(':focus-visible'); }}
          onBlur={() => { keyboardFocus.current = false; }}
          data-dragging={dragging}
          onPointerDown={beginDrag}
          onPointerMove={move}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={event => {
            if (event.target === event.currentTarget) endDrag(event);
          }}
        >
          <canvas className="orbit-globe" ref={canvas} aria-hidden="true" />
          <div className="orbit-hit" data-globe-drag="" aria-hidden="true" />
          {groups.map(({ label }, index) => {
            const Icon = icons[index];
            return <button
              className="orbit-node"
              data-globe-drag=""
              key={label}
              type="button"
              style={{ '--orb-color': colors[index] } as CSSProperties}
              onPointerEnter={event => { if (event.pointerType === 'mouse') hovering.current = true; }}
              onPointerLeave={event => { if (event.pointerType === 'mouse') hovering.current = false; }}
              aria-label={label}
              aria-controls="skill-tiles"
              aria-pressed={selected === index}
              data-skill={index}
              onClick={clickSkill}
            >
              <Icon size={23} weight="bold" aria-hidden="true" />
              <span>{t.short[index]}</span>
            </button>;
          })}
        </div>
        <div className="orbit-toolbar">
          <button type="button" aria-label={t.rotateLeft} onClick={() => turnTo((target.current?.yaw ?? angle.current) - skillStep)}>
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <span className="orbit-touch-guide">{t.guide}</span>
          <span className="orbit-mouse-guide">{t.mouseGuide}</span>
          <button type="button" aria-label={t.rotateRight} onClick={() => turnTo((target.current?.yaw ?? angle.current) + skillStep)}>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="orbit-content">
        <div className="orbit-index" role="group" aria-label={t.groups}>
          {groups.map(({ label }, index) => {
            const Icon = icons[index];
            return <button
              key={label}
              type="button"
              aria-controls="skill-tiles"
              aria-pressed={selected === index}
              style={{ '--orb-color': colors[index] } as CSSProperties}
              data-skill={index}
              onClick={clickSkill}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </button>;
          })}
        </div>
        <section id="skill-tiles" className="skill-board" ref={board} aria-labelledby="skill-tiles-title"
          style={{ '--orb-color': colors[selected] } as CSSProperties}>
          <div className="skill-board-header">
            <SelectedIcon size={26} aria-hidden="true" />
            <div>
              <h3 id="skill-tiles-title">{group.label}</h3>
              <p>{t.guideTiles}</p>
            </div>
          </div>
          <p className="sr-only" role="status">{group.label}</p>
          <ul className="skill-tile-grid" key={group.label}>
            {group.tiles.map(({ label, links }, index) => (
              <li className="skill-tile" key={label} style={{
                '--tile-delay': `${index * 36}ms`,
                '--tile-angle': `${index % 2 === 0 ? -9 : 9}deg`,
              } as CSSProperties}>
                {links.length ? (
                  <details name="skill-evidence">
                    <summary>
                      <span>{label}</span>
                      <Plus size={15} aria-hidden="true" />
                    </summary>
                    <ul className="skill-tile-evidence">
                      {links.map((link, i) => <li key={i}>{link}</li>)}
                    </ul>
                  </details>
                ) : <span className="skill-tile-label">{label}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
