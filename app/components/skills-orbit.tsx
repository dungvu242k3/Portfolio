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
import { ChapterStage } from './scene/chapter-stage';
import './skills-orbit.css';

const tau = Math.PI * 2;
const icons = [Code, BracketsCurly, Cpu, Scan, Graph, Database];
const colors = ['#99d2f0', '#adc3ff', '#f1bd8a', '#a4dece', '#cdbaf8', '#a9cfef'];
type SkillItem = { label: string; tiles: { label: string; links: ReactNode[] }[] };
type Drag = { id: number; x: number; y: number; lastX: number; t: number; velocity: number; moved: boolean };
type Tap = { id: number; x: number; y: number; button: HTMLButtonElement };

const strings = {
  vi: {
    rotateLeft: 'Xoay khối cầu sang trái',
    rotateRight: 'Xoay khối cầu sang phải',
    guide: 'Kéo ngang để xoay · Chạm vào một nhóm để xem',
    groups: 'Chọn nhóm kỹ năng',
    guideTiles: 'Mở ô có dấu + để xem nơi đã dùng công nghệ đó.',
  },
  en: {
    rotateLeft: 'Rotate the sphere left',
    rotateRight: 'Rotate the sphere right',
    guide: 'Drag sideways to rotate · Select a group to see more',
    groups: 'Choose a skill group',
    guideTiles: 'Open a tile marked + to see where I used it.',
  },
};

function longitude(index: number) {
  return index * tau / icons.length - .34;
}

export default function SkillsOrbit({ locale, groups }: { locale: Locale; groups: SkillItem[] }) {
  const t = strings[locale];
  const [angle, setAngle] = useState(0);
  const [selected, setSelected] = useState(1);
  const board = useRef<HTMLElement>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const animation = useRef(0);
  const tap = useRef<Tap | null>(null);
  const ignoreClick = useRef(false);

  useEffect(() => () => cancelAnimationFrame(animation.current), []);

  function turnTo(target: number) {
    cancelAnimationFrame(animation.current);
    let start: number | undefined;
    function update(now: number) {
      start ??= now;
      const t = Math.min((now - start) / 310, 1);
      const ease = 1 - (1 - t) ** 3;
      setAngle(angle + (target - angle) * ease);
      if (t < 1) animation.current = requestAnimationFrame(update);
    }
    animation.current = requestAnimationFrame(update);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    cancelAnimationFrame(animation.current);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, t: performance.now(), velocity: 0, moved: false,
    };
  }

  function beginTap(event: PointerEvent<HTMLDivElement>) {
    tap.current = null;
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick.current = false;
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-skill]');
    if (!button || event.pointerType === 'mouse') return;
    cancelAnimationFrame(animation.current);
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
      if (dy > 8 && dy > dx) { drag.current = null; return; }
      if (dx < 7) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      tap.current = null;
      ignoreClick.current = true;
      pointer.moved = true;
      setDragging(true);
    }
    const now = performance.now();
    const shift = (event.clientX - pointer.lastX) * .009;
    pointer.velocity = Math.max(-.012, Math.min(.012, shift / Math.max(12, now - pointer.t)));
    pointer.lastX = event.clientX;
    pointer.t = now;
    setAngle(previous => previous + shift);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || event.pointerId !== pointer.id) return;
    drag.current = null;
    setDragging(false);
    if (!pointer.moved) return;
    let previousTime = performance.now();
    if (event.type !== 'pointerup' || previousTime - pointer.t > 100) return;
    let velocity = pointer.velocity;
    function glide(now: number) {
      const dt = Math.min(32, now - previousTime);
      previousTime = now;
      velocity *= Math.exp(-dt / 105);
      if (Math.abs(velocity) < .00013) return;
      setAngle(previous => previous + velocity * dt);
      animation.current = requestAnimationFrame(glide);
    }
    animation.current = requestAnimationFrame(glide);
  }

  function showSkill(index: number) {
    setSelected(index);
    const aligned = -longitude(index);
    turnTo(aligned + Math.round((angle - aligned) / tau) * tau);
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
          className="orbit-stage"
          data-dragging={dragging}
          onPointerDown={beginDrag}
          onPointerMove={move}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={event => { if (!drag.current?.moved) endDrag(event); }}
          onLostPointerCapture={endDrag}
        >
          <ChapterStage kind="skills" selected={selected} angle={angle} embedded />
          <div className="orbit-sphere" aria-hidden="true">
            <i /><i /><i />
          </div>
          {groups.map(({ label }, index) => {
            const theta = angle + longitude(index);
            const depth = Math.cos(theta);
            const Icon = icons[index];
            const visible = depth > -.11;
            const style = {
              '--orb-x': `${50 + Math.sin(theta) * 29}%`,
              '--orb-y': `${50 + (index % 2 === 0 ? -14 : 14) * (.85 + depth * .15)}%`,
              '--orb-depth': .78 + Math.max(0, depth) * .21,
              '--orb-color': colors[index],
              zIndex: Math.round(20 + depth * 15),
            } as CSSProperties;
            return <button
              className="orbit-node"
              key={label}
              type="button"
              style={style}
              aria-label={label}
              aria-controls="skill-tiles"
              aria-pressed={selected === index}
              aria-hidden={!visible || undefined}
              tabIndex={visible ? 0 : -1}
              data-behind={!visible}
              data-skill={index}
              onClick={clickSkill}
            >
              <Icon size={23} aria-hidden="true" />
              <span>{label}</span>
            </button>;
          })}
        </div>
        <div className="orbit-toolbar">
          <button type="button" aria-label={t.rotateLeft} onClick={() => turnTo(angle - tau / icons.length)}>
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <span>{t.guide}</span>
          <button type="button" aria-label={t.rotateRight} onClick={() => turnTo(angle + tau / icons.length)}>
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
