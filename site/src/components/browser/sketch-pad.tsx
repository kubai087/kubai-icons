"use client";
// A freehand canvas that finds icons by shape. Strokes are stored in normalized [0, 1]
// canvas coordinates, so resizing the pad keeps a drawing intact.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import type { Stroke, StrokePoint } from "sketch-svg-match";
import { EraserIcon, MaximizeIcon, MinimizeIcon, RedoIcon, TrashIcon, UndoIcon } from "@/components/kit/ui-icons";
import { eraseSketchStrokes } from "@/lib/sketch";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";

const COMPACT_SIZE = 180;
const EXPANDED_SIZE = 280;
const MIN_POINT_DISTANCE = 0.008;

type EraseDrag = { initialStrokes: Stroke[]; currentStrokes: Stroke[]; lastPoint: StrokePoint };

export function SketchPad({ strokes, onChange, loading, error, count, elapsedMs }: {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  loading: boolean;
  error: boolean;
  count: number;
  elapsedMs: number | null;
}) {
  const tr = useTr();
  const { resolvedTheme } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [eraserActive, setEraserActive] = useState(false);
  const [history, setHistory] = useState<{ undo: Stroke[][]; redo: Stroke[][] }>({ undo: [], redo: [] });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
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
  const fgRef = useRef("#111827");

  strokesRef.current = strokes;
  onChangeRef.current = onChange;

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  // Strokes set from outside (such as a URL on load) start a fresh history.
  useEffect(() => {
    if (strokes === lastEmittedRef.current) return;
    lastEmittedRef.current = strokes;
    historyRef.current = { undo: [], redo: [] };
    setHistory(historyRef.current);
  }, [strokes]);

  const maxCanvas = Math.max(140, Math.min(EXPANDED_SIZE, (viewportWidth || 360) - 32));
  const size = Math.min(expanded ? EXPANDED_SIZE : COMPACT_SIZE, maxCanvas);

  const refreshColors = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const color = getComputedStyle(canvas).color;
    if (color) fgRef.current = color;
  }, []);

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
    const pixelSize = Math.round(size * dpr);
    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const fg = fgRef.current;
    // Subtle safe-area guide and crosshairs.
    const inset = Math.round(size * 0.11);
    const boxSize = size - inset * 2;
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(inset, inset, boxSize, boxSize);
    ctx.beginPath();
    ctx.moveTo(size / 2, inset);
    ctx.lineTo(size / 2, size - inset);
    ctx.moveTo(inset, size / 2);
    ctx.lineTo(size - inset, size / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const all = activeStrokeRef.current
      ? [...(gestureBaseRef.current ?? []), activeStrokeRef.current]
      : eraseDragRef.current
        ? eraseDragRef.current.currentStrokes
        : strokesRef.current;

    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;
    ctx.lineWidth = expanded ? 6 : 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of all) {
      const pts = stroke.points;
      if (!pts.length) continue;
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x * size, pts[0].y * size, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(pts[0].x * size, pts[0].y * size);
      if (pts.length === 2) {
        ctx.lineTo(pts[1].x * size, pts[1].y * size);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = ((pts[i].x + pts[i + 1].x) * 0.5) * size;
          const yc = ((pts[i].y + pts[i + 1].y) * 0.5) * size;
          ctx.quadraticCurveTo(pts[i].x * size, pts[i].y * size, xc, yc);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x * size, last.y * size);
      }
      ctx.stroke();
    }
    ctx.restore();
  }, [size, expanded]);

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
    refreshColors();
    redrawCanvas();
  }, [refreshColors, redrawCanvas, resolvedTheme, strokes]);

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
        emit([...(gestureBaseRef.current ?? []), activeStrokeRef.current]);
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
    // The eraser and the ink each contribute half the brush width to the clipping distance.
    const clipRadius = (expanded ? 6 : 4) / size;
    const remaining = eraseSketchStrokes(drag.currentStrokes, drag.lastPoint, point, clipRadius);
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
    emit([...base, active]);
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
  const status = error
    ? tr("Could not load sketch search", "无法加载手绘搜索")
    : loading
      ? tr("Loading…", "加载中…")
      : !hasStrokes
        ? tr("Draw to match", "画一笔来匹配")
        : elapsedMs !== null
          ? tr("{count} · {ms} ms", "{count} · {ms} ms", { count, ms: elapsedMs.toFixed(1) })
          : "";

  const toolClass = "grid size-7 place-items-center rounded-md bg-background/85 text-foreground/70 opacity-70 backdrop-blur transition-[opacity,color,background-color] hover:bg-background hover:opacity-100 disabled:opacity-25 pointer-coarse:size-9";

  return (
    <div
      ref={boxRef}
      role="region"
      aria-label={tr("Draw to search", "手绘搜索")}
      className={cn(
        "relative inline-block max-w-full overflow-hidden rounded-card border bg-surface text-foreground transition-[border-color,width,height] duration-150",
        expanded && "border-brand/50",
      )}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        aria-label={tr("Drawing canvas", "手绘画布")}
        className={cn("block touch-none select-none", eraserActive ? "cursor-cell" : "cursor-crosshair")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishGesture}
        onPointerCancel={finishGesture}
        onLostPointerCapture={finishGesture}
      />
      {(canUndo || canRedo) && (
        <div className="absolute top-1.5 start-1.5 flex items-center gap-0.5">
          <button
            type="button"
            className={toolClass}
            aria-label={tr("Undo", "撤销")}
            title={tr("Undo", "撤销")}
            disabled={!canUndo}
            onClick={undo}
          >
            <UndoIcon className="size-4" />
          </button>
          <button
            type="button"
            className={toolClass}
            aria-label={tr("Redo", "重做")}
            title={tr("Redo", "重做")}
            disabled={!canRedo}
            onClick={redo}
          >
            <RedoIcon className="size-4" />
          </button>
        </div>
      )}
      {(hasStrokes || eraserActive) && (
        <div className="absolute top-1.5 end-1.5 flex items-center gap-0.5">
          <button
            type="button"
            className={cn(toolClass, eraserActive && "bg-brand/15 text-brand opacity-100")}
            aria-label={tr("Eraser", "橡皮擦")}
            title={tr("Eraser", "橡皮擦")}
            aria-pressed={eraserActive}
            onClick={() => setEraserActive((v) => !v)}
          >
            <EraserIcon className="size-4" />
          </button>
          <button
            type="button"
            className={toolClass}
            aria-label={tr("Clear", "清空")}
            title={tr("Clear", "清空")}
            disabled={!hasStrokes}
            onClick={clear}
          >
            <TrashIcon className="size-4" />
          </button>
        </div>
      )}
      <button
        type="button"
        className={cn(toolClass, "absolute bottom-1.5 start-1.5")}
        aria-label={expanded ? tr("Smaller", "缩小") : tr("Larger", "放大")}
        title={expanded ? tr("Smaller", "缩小") : tr("Larger", "放大")}
        aria-pressed={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? <MinimizeIcon className="size-4" /> : <MaximizeIcon className="size-4" />}
      </button>
      <span
        aria-live="polite"
        className="pointer-events-none absolute end-2 bottom-2 start-12 truncate text-end font-mono text-caption text-muted-foreground"
      >
        {status}
      </span>
    </div>
  );
}
