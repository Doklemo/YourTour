"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { Destination } from "../data";

export function DestinationStack({ places, index, onSelect, renderCard }: {
  places: Destination[];
  index: number;
  onSelect: (index: number) => void;
  renderCard: (place: Destination) => ReactNode;
}) {
  const [drag, setDrag] = useState(0);
  const [cardWidth, setCardWidth] = useState(1);
  const progress = Math.min(1, Math.abs(drag) / (cardWidth * 0.65));
  const [exit, setExit] = useState<{ index: number; direction: number } | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; start: number; horizontal: boolean } | null>(null);
  const suppressClick = useRef(false);
  const wrap = (value: number) => (value + places.length) % places.length;

  // A cancelled or suppressed CSS transition never fires transitionend.
  useEffect(() => {
    if (!exit) return;
    const fallback = window.setTimeout(() => setExit(null), 800);
    return () => window.clearTimeout(fallback);
  }, [exit]);

  function select(target: number, direction: number) {
    if (exit || target === index) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setExit({ index, direction });
    }
    setDrag(0);
    onSelect(target);
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || exit) return;
    suppressClick.current = false;
    setCardWidth(Math.max(1, event.currentTarget.clientWidth));
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, horizontal: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || event.pointerId !== g.id) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (!g.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return; }
      g.horizontal = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(g.id);
    }
    setDrag(dx);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || event.pointerId !== g.id) return;
    gesture.current = null;
    setDrag(0);
    if (!g.horizontal || event.type !== "pointerup") return;
    const dx = event.clientX - g.x;
    const distance = Math.abs(dx);
    const velocity = distance / Math.max(1, event.timeStamp - g.start);
    if (distance >= Math.min(90, event.currentTarget.clientWidth * 0.2) || (distance > 24 && velocity > 0.45)) {
      const direction = dx < 0 ? 1 : -1;
      select(wrap(index + direction), direction);
    }
  }

  return (
    <div className="home-featured" role="region" aria-label="Top destinations" aria-roledescription="carousel"
      tabIndex={0} aria-keyshortcuts="ArrowLeft ArrowRight"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || exit) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        event.currentTarget.focus({ preventScroll: true });
        select(wrap(index + direction), direction);
      }}>
      <div className="destination-stack" onPointerDown={begin} onPointerMove={move}
        onPointerUp={finish} onPointerCancel={finish}
        onLostPointerCapture={event => { if (event.target === event.currentTarget) finish(event); }}
        onPointerLeave={() => { if (!gesture.current?.horizontal) gesture.current = null; }}
        onDragStart={event => event.preventDefault()}
        onClickCapture={event => {
          if (suppressClick.current && event.detail > 0) { event.preventDefault(); event.stopPropagation(); }
          suppressClick.current = false;
        }}>
        {places.map((place, i) => {
          const active = i === index;
          const departing = i === exit?.index;
          const side = i === wrap(index - 1) ? -1 : i === wrap(index + 1) ? 1 : 0;
          const position = departing ? "departing" : active ? "front" : side ? "side" : "behind";
          if (position === "behind") return null;
          const incoming = side !== 0 && side === -Math.sign(drag);
          const advance = incoming ? progress : 0;
          const retreat = incoming ? 0 : progress;
          return (
            <div key={place.id} className="destination-layer" data-position={position}
              data-dragging={drag !== 0 || undefined}
              data-incoming={incoming || undefined}
              style={{
                "--side-travel": side * (1 - advance),
                "--side-tilt": side * 5 * (1 - advance) + "deg",
                "--side-scale": 0.88 + 0.12 * advance - 0.04 * retreat,
                "--drag": drag + "px",
                "--angle": Math.max(-15, Math.min(15, drag / 22)) + "deg",
                "--exit": -(exit?.direction ?? 0),
              } as CSSProperties}
              onTransitionEnd={event => {
                if (departing && event.target === event.currentTarget && event.propertyName === "transform") setExit(null);
              }}>
              <div inert={!active} aria-hidden={!active}>{renderCard(place)}</div>
              {position === "side" && <button type="button" className="destination-edge"
                aria-label={side < 0 ? "Previous destination" : "Next destination"} onClick={() => select(i, side)} />}
            </div>
          );
        })}
      </div>
      <span className="sr-only" role="status">{places[index].name}, {index + 1} of {places.length}</span>
      <div className="home-carousel-controls">
        {places.map((place, i) => <button key={place.id} type="button" aria-label={`Show ${place.name}`}
          aria-pressed={index === i} onClick={() => select(i, wrap(i - index) <= places.length / 2 ? 1 : -1)} />)}
      </div>
    </div>
  );
}
