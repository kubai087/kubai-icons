"use client";
// A freehand canvas that finds icons by shape. Strokes are stored in normalized [0, 1]
// canvas coordinates, so resizing the pad keeps a drawing intact.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Stroke, StrokePoint } from "sketch-svg-match";
import { EraserIcon, MaximizeIcon, MinimizeIcon, PencilLineIcon, RedoIcon, TrashIcon, UndoIcon, XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { eraseSketchStrokes } from "@/lib/sketch";
import { tidyStroke, traceStroke } from "@/lib/sketch-ink";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";

const COMPACT_SIZE = 180;
const EXPANDED_SIZE = 280;
/** The largest it gets on a phone, where it is as wide as the search box. */
const PHONE_SIZE = 384;
/** The canvas is inverted in the dark theme, so the ink follows the theme without a redraw. */
const INK = "#111";
const INK_WIDTH = 0.022;
/** How far from the pointer the eraser reaches, about the size of the one drawn as its cursor. */
const ERASER_REACH = 0.04;
/** The library's eraser on a white outline, so it shows on either theme. It rubs with its lower left end. */
const ERASER_CURSOR = (() => {
  const body = "M4.105 17.23C3.448 16.573 3.031 16.157 3.031 15.639C3.031 15.121 3.448 14.705 4.105 14.048L13.898 4.255C14.555 3.598 14.971 3.181 15.489 3.181C16.007 3.181 16.423 3.598 17.08 4.255L19.095 6.27C19.752 6.927 20.169 7.343 20.169 7.861C20.169 8.379 19.752 8.795 19.095 9.452L9.302 19.245C8.645 19.902 8.229 20.319 7.711 20.319C7.193 20.319 6.777 19.902 6.12 19.245Z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#fff" stroke-linejoin="round"><path d="${body}" stroke="#fff" stroke-width="5"/><path d="${body}M7.057 11.096L12.254 16.293" stroke="#111" stroke-width="2"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 5 18, cell`;
})();
const MIN_POINT_DISTANCE = 0.004;

type EraseDrag = { initialStrokes: Stroke[]; currentStrokes: Stroke[]; lastPoint: StrokePoint };

export function SketchPad({ strokes, onChange, onClose, loading, error }: {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  onClose: () => void;
  loading: boolean;
  error: boolean;
}) {
  const tr = useTr();
  const [expanded, setExpanded] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [eraserActive, setEraserActive] = useState(false);
  const [history, setHistory] = useState<{ undo: Stroke[][]; redo: Stroke[][] }>({ undo: [], redo: [] });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef(strokes);
  const onChangeRef = useRef(onChange);
  const lastEmittedRef = useRef<Stroke[] | null>(null);
  const historyRef = useRef(history);
  const activeStrokeRef = useRef<{ points: StrokePoint[] } | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const eraseDragRef = useRef<EraseDrag | null>(null);
  const gestureBaseRef = useRef<Stroke[] | null>(null);
  const gestureRectRef = useRef<DOMRect | null>(null);
  const liveTimerRef = useRef<number | null>(null);
  const redrawRafRef = useRef<number | undefined>(undefined);

  strokesRef.current = strokes;
  onChangeRef.current = onChange;

  // Strokes set from outside (such as a URL on load) start a fresh history.
  useEffect(() => {
    if (strokes === lastEmittedRef.current) return;
    lastEmittedRef.current = strokes;
    historyRef.current = { undo: [], redo: [] };
    setHistory(historyRef.current);
  }, [strokes]);

  const redrawCanvas = useCallback(() => {
    if (redrawRafRef.current !== undefined) {
      cancelAnimationFrame(redrawRafRef.current);
      redrawRafRef.current = undefined;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Always as sharp as the largest pad needs, so changing the size only scales the picture.
    const pixelSize = Math.round(PHONE_SIZE * dpr);
    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }
    ctx.save();
    ctx.clearRect(0, 0, pixelSize, pixelSize);

    const all = activeStrokeRef.current
      ? [...(gestureBaseRef.current ?? []), { points: tidyStroke(activeStrokeRef.current.points, false) }]
      : eraseDragRef.current
        ? eraseDragRef.current.currentStrokes
        : strokesRef.current;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = INK_WIDTH * pixelSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of all) {
      const pts = stroke.points;
      if (!pts.length) continue;
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x * pixelSize, pts[0].y * pixelSize, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      traceStroke(ctx, pts, pixelSize);
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  const scheduleRedraw = useCallback(() => {
    if (typeof requestAnimationFrame === "undefined") {
      redrawCanvas();
      return;
    }
    if (redrawRafRef.current !== undefined) return;
    redrawRafRef.current = requestAnimationFrame(() => {
      redrawRafRef.current = undefined;
      redrawCanvas();
    });
  }, [redrawCanvas]);

  useLayoutEffect(() => {
    redrawCanvas();
  }, [redrawCanvas, strokes]);

  useEffect(() => () => {
    if (redrawRafRef.current !== undefined) cancelAnimationFrame(redrawRafRef.current);
    if (liveTimerRef.current !== null) clearTimeout(liveTimerRef.current);
  }, []);

  const emit = useCallback((next: Stroke[]) => {
    strokesRef.current = next;
    lastEmittedRef.current = next;
    onChangeRef.current(next);
  }, []);

  const cancelLiveTimer = useCallback(() => {
    if (liveTimerRef.current !== null) {
      clearTimeout(liveTimerRef.current);
      liveTimerRef.current = null;
    }
  }, []);

  const scheduleLiveEmit = useCallback(() => {
    if (liveTimerRef.current !== null) return;
    liveTimerRef.current = window.setTimeout(() => {
      liveTimerRef.current = null;
      if (activeStrokeRef.current) {
        emit([...(gestureBaseRef.current ?? []), { points: tidyStroke(activeStrokeRef.current.points, false) }]);
      } else if (eraseDragRef.current) {
        emit(eraseDragRef.current.currentStrokes);
      }
    }, 60);
  }, [emit]);

  const pushUndo = useCallback((previous: Stroke[]) => {
    const next = { undo: [...historyRef.current.undo, previous], redo: [] };
    historyRef.current = next;
    setHistory(next);
  }, []);

  const pointFromClient = (clientX: number, clientY: number, rect: DOMRect): StrokePoint => ({
    x: (clientX - rect.left) / Math.max(1, rect.width),
    y: (clientY - rect.top) / Math.max(1, rect.height),
  });

  const coalesced = (event: React.PointerEvent<HTMLCanvasElement>): readonly PointerEvent[] => {
    const samples = event.nativeEvent.getCoalescedEvents?.();
    return samples && samples.length > 0 ? samples : [event.nativeEvent];
  };

  const resetGesture = useCallback(() => {
    const pointerId = activePointerIdRef.current;
    activePointerIdRef.current = null;
    eraseDragRef.current = null;
    activeStrokeRef.current = null;
    gestureBaseRef.current = null;
    gestureRectRef.current = null;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (pointerId !== null && canvas?.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  }, []);

  const eraseTo = (point: StrokePoint, drag: EraseDrag): boolean => {
    const remaining = eraseSketchStrokes(drag.currentStrokes, drag.lastPoint, point, ERASER_REACH);
    drag.lastPoint = point;
    if (remaining === drag.currentStrokes) return false;
    drag.currentStrokes = remaining;
    return true;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null || (event.button !== 0 && event.pointerType === "mouse")) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    event.preventDefault();
    activePointerIdRef.current = event.pointerId;
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    gestureRectRef.current = rect;
    const point = pointFromClient(event.clientX, event.clientY, rect);
    const current = strokesRef.current;
    gestureBaseRef.current = current;
    if (eraserActive) {
      const drag: EraseDrag = { initialStrokes: current, currentStrokes: current, lastPoint: point };
      eraseDragRef.current = drag;
      if (eraseTo(point, drag)) {
        scheduleRedraw();
        scheduleLiveEmit();
      }
      return;
    }
    activeStrokeRef.current = { points: [point] };
    setIsDrawing(true);
    scheduleRedraw();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    const rect = gestureRectRef.current;
    if (!rect) return;
    const samples = coalesced(event);
    if (eraseDragRef.current) {
      const drag = eraseDragRef.current;
      let changed = false;
      for (const sample of samples) {
        if (eraseTo(pointFromClient(sample.clientX, sample.clientY, rect), drag)) changed = true;
      }
      if (changed) {
        scheduleRedraw();
        scheduleLiveEmit();
      }
      return;
    }
    const active = activeStrokeRef.current;
    if (!active) return;
    let added = false;
    for (const sample of samples) {
      const pt = pointFromClient(sample.clientX, sample.clientY, rect);
      const last = active.points[active.points.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= MIN_POINT_DISTANCE) {
        active.points.push(pt);
        added = true;
      }
    }
    if (added) {
      scheduleRedraw();
      scheduleLiveEmit();
    }
  };

  const finishGesture = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    cancelLiveTimer();
    const base = gestureBaseRef.current;
    const drag = eraseDragRef.current;
    if (drag) {
      if (event.type === "pointerup") {
        const rect = gestureRectRef.current;
        if (rect) eraseTo(pointFromClient(event.clientX, event.clientY, rect), drag);
      }
      const final = drag.currentStrokes;
      const initial = drag.initialStrokes;
      resetGesture();
      if (final === initial) return;
      pushUndo(initial);
      emit(final);
      redrawCanvas();
      return;
    }
    const active = activeStrokeRef.current;
    resetGesture();
    if (!active || !base) return;
    pushUndo(base);
    emit([...base, { points: tidyStroke(active.points, true) }]);
    redrawCanvas();
  };

  const undo = useCallback(() => {
    if (activePointerIdRef.current !== null) return;
    const current = strokesRef.current;
    const stack = historyRef.current;
    if (!stack.undo.length && !current.length) return;
    const previous = stack.undo.length ? stack.undo[stack.undo.length - 1] : current.slice(0, -1);
    const next = { undo: stack.undo.slice(0, -1), redo: [...stack.redo, current] };
    historyRef.current = next;
    setHistory(next);
    emit(previous);
  }, [emit]);

  const redo = useCallback(() => {
    if (activePointerIdRef.current !== null) return;
    const stack = historyRef.current;
    const next = stack.redo[stack.redo.length - 1];
    if (!next) return;
    const updated = { undo: [...stack.undo, strokesRef.current], redo: stack.redo.slice(0, -1) };
    historyRef.current = updated;
    setHistory(updated);
    emit(next);
  }, [emit]);

  const clear = () => {
    resetGesture();
    cancelLiveTimer();
    setEraserActive(false);
    const next = { undo: [], redo: [] };
    historyRef.current = next;
    setHistory(next);
    emit([]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activePointerIdRef.current !== null || !(e.ctrlKey || e.metaKey)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const key = e.key.toLowerCase();
      if ((key === "z" && e.shiftKey) || (key === "y" && !e.shiftKey)) {
        if (!historyRef.current.redo.length) return;
        e.preventDefault();
        redo();
      } else if (key === "z" && !e.shiftKey) {
        if (!historyRef.current.undo.length && !strokesRef.current.length) return;
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const hasStrokes = strokes.length > 0 || isDrawing;
  const canUndo = history.undo.length > 0 || strokes.length > 0;
  const canRedo = history.redo.length > 0;
  // Said in the middle of the empty canvas. A drawing takes its place, unless its search cannot run.
  const note = error
    ? tr("Could not load sketch search", "无法加载手绘搜索")
    : !hasStrokes
      ? tr("Draw to match", "画个形状找图标")
      : loading
        ? tr("Loading…", "加载中…")
        : "";

  const tool = (label: string, icon: React.ReactNode, props: React.ComponentProps<typeof Button>) => (
    <Button variant="ghost" size="icon-sm" aria-label={label} data-tip={label} {...props} className={cn("text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground pointer-coarse:size-8 max-sm:size-9", props.className)}>
      {icon}
    </Button>
  );

  return (
    <div role="region" aria-label={tr("Draw to search", "手绘搜索")} className="w-(--pad) transition-[width] duration-200 ease-out motion-reduce:transition-none max-sm:w-full" style={{ "--pad": `${expanded ? EXPANDED_SIZE : COMPACT_SIZE}px` } as React.CSSProperties}>
      <div className="relative aspect-square w-full">
        {/* The dots lie centred, so they mark the middle of the icon. */}
        <div aria-hidden className="absolute inset-0 bg-center text-foreground/12 [background-image:radial-gradient(currentColor_1px,transparent_1px)]" style={{ backgroundSize: "10% 10%" }} />
        <canvas
          ref={canvasRef}
          style={{ cursor: eraserActive ? ERASER_CURSOR : "crosshair" }}
          aria-label={tr("Drawing canvas", "手绘画布")}
          className="relative block size-full touch-none select-none dark:invert"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishGesture}
          onPointerCancel={finishGesture}
          onLostPointerCapture={finishGesture}
        />
        <p
          aria-live="polite"
          className={cn("pointer-events-none absolute inset-x-3 text-center text-caption text-muted-foreground", hasStrokes ? "bottom-2" : "top-1/2 -translate-y-1/2")}
        >
          {note && !hasStrokes && !error && <PencilLineIcon className="mx-auto mb-1 box-content size-6 rounded-sm bg-popover p-1" />}
          {note && <span className="rounded-sm bg-popover px-1.5 py-0.5 [box-decoration-break:clone]">{note}</span>}
        </p>
      </div>
      {/* The tools stand below the canvas, clear of the drawing, and never come or go. */}
      <div className="flex items-center gap-0.5 border-t p-1">
        {tool(tr("Undo", "撤销"), <UndoIcon />, { disabled: !canUndo, onClick: undo })}
        {tool(tr("Redo", "重做"), <RedoIcon />, { disabled: !canRedo, onClick: redo })}
        {tool(tr("Eraser", "橡皮擦"), <EraserIcon />, { disabled: !hasStrokes && !eraserActive, "aria-pressed": eraserActive, onClick: () => setEraserActive((v) => !v) })}
        {tool(expanded ? tr("Smaller", "缩小") : tr("Larger", "放大"), expanded ? <MinimizeIcon /> : <MaximizeIcon />, { className: "ms-auto max-sm:hidden", onClick: () => setExpanded((v) => !v) })}
        {tool(tr("Clear", "清空"), <TrashIcon />, { disabled: !hasStrokes, onClick: clear })}
        {/* On a phone the pad covers most of the screen. Closing sits well away from clearing. */}
        {tool(tr("Close", "关闭"), <XIcon />, { className: "ms-auto sm:hidden", onClick: onClose })}
      </div>
    </div>
  );
}
