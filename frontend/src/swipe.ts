import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";

const width = 128;

export function useSwipe() {
  const [row, setRow] = useState<{ id: number; x: number; moving?: boolean } | null>(null);
  const start = useRef<{ x: number; y: number; from: number } | null>(null);
  const moved = useRef(false);

  const open = (id: number) => setRow({ id, x: -width });
  function place(event: PointerEvent) {
    const { from, x } = start.current!;
    const limit = from === -width ? event.currentTarget.clientWidth : width;
    return Math.min(0, Math.max(-limit, from + event.clientX - x));
  }

  function bind(id: number, remove: () => void) {
    const own = row?.id === id ? row : null;
    return {
      style: { "--swipe": `${own?.x ?? 0}px` } as CSSProperties,
      "data-moving": own?.moving,
      onPointerDown(event: PointerEvent) {
        moved.current = false;
        const onSelect = (event.target as Element).closest("select");
        if (event.button || !event.isPrimary || (event.pointerType === "mouse" && onSelect)) return;
        start.current = { x: event.clientX, y: event.clientY, from: own?.x ?? 0 };
      },
      onPointerMove(event: PointerEvent) {
        if (!start.current) return;
        const far = Math.abs(event.clientX - start.current.x);
        if (!moved.current) {
          if (far < 8 || far < Math.abs(event.clientY - start.current.y)) return;
          moved.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setRow({ id, x: place(event), moving: true });
      },
      onPointerUp(event: PointerEvent) {
        if (start.current && moved.current) {
          const wasOpen = start.current.from === -width;
          const x = place(event);
          if (x < -width * 1.6) {
            setRow({ id, x: -event.currentTarget.clientWidth });
            remove();
          } else if (x < (wasOpen ? -width * 0.7 : -width * 0.3)) open(id);
          else setRow(null);
        }
        start.current = null;
      },
      onPointerCancel() {
        if (moved.current) setRow(null);
        start.current = null;
      },
      onPointerLeave() {
        if (!moved.current) start.current = null;
      },
      onClickCapture(event: MouseEvent) {
        if (moved.current && event.detail) {
          event.preventDefault();
          event.stopPropagation();
        } else if (own && !(event.target as Element).closest("button")) setRow(null);
      },
      onDragStart: (event: MouseEvent) => event.preventDefault(),
    };
  }

  return { bind, open, close: () => setRow(null) };
}
