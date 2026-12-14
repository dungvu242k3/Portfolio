import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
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
import { globeSkills, SkillMark } from './skill-marks';
import './skills-orbit.css';

const icons = [Code, BracketsCurly, Cpu, Scan, Graph, Database];
const colors = ['#99d2f0', '#adc3ff', '#f1bd8a', '#a4dece', '#cdbaf8', '#a9cfef'];
type SkillItem = { label: string; tiles: { name: string; label: string; links: ReactNode[] }[] };
type Rotation = { yaw: number; pitch: number };
type Drag = {
  id: number; x: number; y: number; lastX: number; lastY: number;
  t: number; velocity: Rotation; moved: boolean;
};
type Tap = { id: number; x: number; y: number; button: HTMLButtonElement };

export default function SkillsOrbit({ locale, groups }: { locale: Locale; groups: SkillItem[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(0);
  const pitch = useRef(0);
  const velocity = useRef<Rotation>({ yaw: 0, pitch: 0 });
  const target = useRef<Rotation | null>(null);
  const resumeAt = useRef(0);
  const hovering = useRef(false);
  const keyboardFocus = useRef(false);
  const [selected, setSelected] = useState(-1);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const tap = useRef<Tap | null>(null);
  const ignoreClick = useRef(false);

  const hold = useCallback(() => {
    velocity.current = { yaw: 0, pitch: 0 };
    target.current = null;
    resumeAt.current = performance.now() + 3500;
  }, []);

  useEffect(() => {
    const host = stage.current;
    if (!host || !canvas.current) return;
    const globe = createGlobe(host, canvas.current, globeSkills);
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
      if (!delta || !touchesGlobe(event.clientX, event.clientY)) return;
      // Consume the wheel here before the home page advances to another section.
      event.preventDefault();
      event.stopPropagation();
      if (drag.current) return;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 32 :
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 100 : 1;
      const steps = Math.max(-1, Math.min(1, delta * units / 100));
      const yaw = (target.current?.yaw ?? angle.current) - steps * skillStep;
      hold();
      target.current = { yaw, pitch: pitch.current };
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
  }, [hold]);

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const origin = event.target as Element;
    if (!origin.closest('[data-globe-drag]')) return;
    hold();
    const button = origin.closest('button');
    (button ?? event.currentTarget).setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastY: event.clientY, t: event.timeStamp,
      velocity: { yaw: 0, pitch: 0 }, moved: false,
    };
  }

  function beginTap(event: PointerEvent<HTMLDivElement>) {
    tap.current = null;
    if (!event.isPrimary || event.button !== 0) return;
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
    showSkill(start.button.dataset.skill!);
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
    const now = event.timeStamp;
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
    resumeAt.current = event.timeStamp + 2200;
    if (event.type === 'pointerup' && event.timeStamp - pointer.t < 100) {
      velocity.current = pointer.velocity;
    }
  }

  const skills = groups.flatMap((group, groupIndex) => group.tiles.map(tile => ({ ...tile, groupIndex })));
  const group = groups[selected];
  const active = group?.tiles.find(tile => tile.name === selectedSkill);

  function chooseGroup(index: number) {
    if (index === selected) {
      setSelected(-1);
      setSelectedSkill('');
      return;
    }
    const first = groups[index].tiles.find(tile => globeSkills.some(point => point.name === tile.name));
    if (first) focusMark(first.name);
    setSelected(index);
    setSelectedSkill('');
  }

  function focusMark(name: string) {
    const point = globeSkills.find(item => item.name === name);
    if (!point) return;
    hold();
    const nearest = (from: number, to: number) => to + Math.round((from - to) / tau) * tau;
    target.current = {
      yaw: nearest(angle.current, -point.longitude),
      pitch: nearest(pitch.current, point.latitude),
    };
  }

  function showSkill(name: string) {
    const tile = skills.find(item => item.name === name);
    if (!tile) return;
    focusMark(name);
    setSelected(tile.groupIndex);
    setSelectedSkill(name);
  }

  return (
    <div className="skills-orbit"
      onPointerDownCapture={() => { ignoreClick.current = false; }}
      onClickCapture={event => {
        // A touch release can move a project link under the synthetic click.
        if (!ignoreClick.current || event.detail === 0) return;
        event.preventDefault();
        event.stopPropagation();
        ignoreClick.current = false;
      }}>
      <div className="orbit-index" role="group" aria-label={locale === 'vi' ? 'Nhóm kỹ năng' : 'Skill groups'}>
        {groups.map(({ label }, index) => {
          const Icon = icons[index];
          return (
            <button key={label} type="button" aria-controls="skill-tiles" aria-expanded={selected === index}
              style={{ '--orb-color': colors[index] } as CSSProperties} onClick={() => chooseGroup(index)}>
              <Icon size={19} aria-hidden="true" />{label}
            </button>
          );
        })}
      </div>
      <div id="skill-tiles" hidden={!group}>
        {group && (
          <div className="skill-choices" key={group.label} role="group" aria-label={group.label}>
            {group.tiles.map(({ label, name, links }, i) => (
              <button type="button" key={name} aria-pressed={selectedSkill === name}
                style={{ animationDelay: `${i * 26}ms` }} onClick={() => showSkill(name)}>
                {label}{links.length > 0 && <Plus size={13} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
        <div className="skill-projects" aria-live="polite">
          {active?.links.map((link, i) => <span key={i}>{link}</span>)}
        </div>
      </div>
      <div className="orbit-visual">
        <div
          ref={stage}
          className="orbit-stage"
          onFocus={event => { keyboardFocus.current = event.target.matches(':focus-visible'); }}
          onBlur={() => { keyboardFocus.current = false; }}
          data-dragging={dragging}
          onPointerDownCapture={beginTap}
          onPointerMoveCapture={trackTap}
          onPointerDown={beginDrag}
          onPointerMove={move}
          onPointerUp={event => { endDrag(event); finishTap(event); }}
          onPointerCancel={event => { tap.current = null; endDrag(event); }}
          onLostPointerCapture={event => {
            if (event.target === event.currentTarget) endDrag(event);
          }}
        >
          <canvas className="orbit-globe" ref={canvas} aria-hidden="true" />
          <div className="orbit-hit" data-globe-drag="" aria-hidden="true" />
          {globeSkills.map(({ name }) => (
            <button key={name} className="orbit-node" data-globe-drag="" data-skill={name}
              type="button" aria-label={name} aria-controls="skill-tiles" aria-pressed={name === selectedSkill}
              onPointerEnter={event => { if (event.pointerType === 'mouse') hovering.current = true; }}
              onPointerLeave={event => { if (event.pointerType === 'mouse') hovering.current = false; }}
              onClick={() => showSkill(name)}>
              <SkillMark name={name} />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="skill-ribbon" role="group" aria-label={locale === 'vi' ? 'Tất cả kỹ năng' : 'All skills'}>
        <div className="ribbon-track">
          {[0, 1].map(copy => (
            <ul key={copy} aria-hidden={copy === 1}>
              {skills.map(({ name, label }) => (
                <li key={name}>
                  <button type="button" tabIndex={-1} onClick={() => showSkill(name)}>
                    <SkillMark name={name} />{label}
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
