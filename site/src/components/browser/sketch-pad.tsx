"use client";
// A freehand canvas that finds icons by shape. Strokes are stored in normalized [0, 1]
// canvas coordinates, so resizing the pad keeps a drawing intact.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Stroke, StrokePoint } from "sketch-svg-match";
import { ClearIcon, EraserIcon, MaximizeIcon, MinimizeIcon, NotebookPenIcon, RedoIcon, UndoIcon, XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { eraseSketchStrokes } from "@/lib/sketch";
import { paintGrain, paintStroke, tidyStroke } from "@/lib/sketch-ink";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";
import { EraserTool, PencilTool } from "./sketch-tools";

const COMPACT_SIZE = 180;
const EXPANDED_SIZE = 280;
/** The largest it gets on a phone, where it is as wide as the search box. */
const PHONE_SIZE = 384;
/** The canvas is inverted in the dark theme, so the ink follows the theme without a redraw. */
const INK = "#111";
const INK_WIDTH = 0.022;
/** How far from the pointer the eraser reaches: half the width of the one drawn there. */
const ERASER_REACH = 0.04;
/** How long the smear behind the eraser lasts, in ms. */
const SMEAR = 320;
/** How far the pencil and the eraser lean, in degrees: held, pressed down, and at most with the movement. */
const LEAN = { held: 34, pressed: 13, moving: 12 };
/** How long the pointer rests in the middle of a stroke before the search runs, in ms. */
const REST = 160;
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
  const layerRef = useRef<{ canvas: HTMLCanvasElement; strokes: Stroke[] | null } | null>(null);
  const hoverRectRef = useRef<DOMRect | null>(null);
  const smearRef = useRef<(StrokePoint & { at: number })[]>([]);
  const toolRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef(false);
  const toolRestRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { stillRef.current = query.matches; };
    // The pad moves under the pointer when the page scrolls or it changes size.
    const moved = () => { hoverRectRef.current = null; };
    update();
    query.addEventListener("change", update);
    window.addEventListener("scroll", moved, { passive: true });
    window.addEventListener("resize", moved);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("scroll", moved);
      window.removeEventListener("resize", moved);
    };
  }, []);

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

    const active = activeStrokeRef.current;
    const done = active ? (gestureBaseRef.current ?? []) : eraseDragRef.current ? eraseDragRef.current.currentStrokes : strokesRef.current;
    const width = INK_WIDTH * pixelSize;
    const paint = (on: CanvasRenderingContext2D, all: readonly Stroke[]) => {
      on.fillStyle = INK;
      for (const { points } of all) {
        if (points.length > 1) paintStroke(on, points, pixelSize, width);
        else if (points.length) {
          on.beginPath();
          on.arc(points[0].x * pixelSize, points[0].y * pixelSize, width / 2, 0, Math.PI * 2);
          on.fill();
        }
      }
      if (all.length) paintGrain(on, pixelSize);
    };

    const now = performance.now();
    const smear = smearRef.current.filter((p) => now - p.at < SMEAR);
    smearRef.current = smear;
    if (active) paint(ctx, [{ points: tidyStroke(active.points, false) }]);
    if (smear.length > 1) {
      ctx.strokeStyle = INK;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = 0.09;
      ctx.lineWidth = ERASER_REACH * 1.7 * pixelSize;
      ctx.beginPath();
      smear.forEach((p, i) => (i ? ctx.lineTo(p.x * pixelSize, p.y * pixelSize) : ctx.moveTo(p.x * pixelSize, p.y * pixelSize)));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // The strokes already drawn are kept as a picture, so each frame draws only the one under the pencil.
    const layer = (layerRef.current ??= { canvas: document.createElement("canvas"), strokes: null });
    if (layer.strokes !== done || layer.canvas.width !== pixelSize) {
      layer.canvas.width = layer.canvas.height = pixelSize;
      const on = layer.canvas.getContext("2d");
      if (on) paint(on, done);
      layer.strokes = done;
    }
    if (done.length) ctx.drawImage(layer.canvas, 0, 0);
    ctx.restore();
    // The smear shrinks away behind the eraser, so it keeps drawing until none is left.
    if (smear.length) redrawRafRef.current = requestAnimationFrame(() => { redrawRafRef.current = undefined; redrawCanvas(); });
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
    clearTimeout(toolRestRef.current);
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

  // The search runs when the pointer rests, since showing the results holds up the line being drawn.
  const scheduleLiveEmit = useCallback(() => {
    if (liveTimerRef.current !== null) clearTimeout(liveTimerRef.current);
    liveTimerRef.current = window.setTimeout(() => {
      liveTimerRef.current = null;
      if (activeStrokeRef.current) {
        emit([...(gestureBaseRef.current ?? []), { points: tidyStroke(activeStrokeRef.current.points, false) }]);
      } else if (eraseDragRef.current) {
        emit(eraseDragRef.current.currentStrokes);
      }
    }, REST);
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

  /** Moves the pencil or eraser to the pointer. A finger covers the spot, so it gets neither. */
  const moveTool = (event: React.PointerEvent<HTMLCanvasElement>, on = true) => {
    const tool = toolRef.current;
    if (!tool) return;
    // Measured once on the way in and once per stroke: doing it on every move holds up the page.
    if (event.type === "pointerenter" || !hoverRectRef.current) hoverRectRef.current = event.currentTarget.getBoundingClientRect();
    const box = gestureRectRef.current ?? hoverRectRef.current;
    const shown = on && event.pointerType !== "touch";
    tool.style.opacity = shown ? "1" : "0";
    if (!shown) return;
    const pressed = activePointerIdRef.current !== null;
    const still = stillRef.current;
    const leaning = pressed && !still ? Math.max(-LEAN.moving, Math.min(LEAN.moving, event.movementX * 1.5)) : 0;
    const lean = (more: number) => tool.style.setProperty("--lean", `${LEAN.held + (pressed && !still ? LEAN.pressed : 0) + more}deg`);
    tool.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`;
    lean(leaning);
    clearTimeout(toolRestRef.current);
    if (leaning) toolRestRef.current = window.setTimeout(() => lean(0), 90);
  };

  const smearTo = (point: StrokePoint) => {
    if (!stillRef.current) smearRef.current.push({ ...point, at: performance.now() });
    scheduleRedraw();
  };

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
    hoverRectRef.current = rect;
    moveTool(event);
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
    moveTool(event);
    if (activePointerIdRef.current !== event.pointerId) return;
    const rect = gestureRectRef.current;
    if (!rect) return;
    const samples = coalesced(event);
    if (eraseDragRef.current) {
      const drag = eraseDragRef.current;
      let changed = false;
      for (const sample of samples) {
        const point = pointFromClient(sample.clientX, sample.clientY, rect);
        smearTo(point);
        if (eraseTo(point, drag)) changed = true;
      }
      if (changed) scheduleLiveEmit();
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
      moveTool(event);
      if (final === initial) return;
      pushUndo(initial);
      emit(final);
      redrawCanvas();
      return;
    }
    const active = activeStrokeRef.current;
    resetGesture();
    moveTool(event);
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

  const toolClass = "absolute top-0 left-0 h-auto max-w-none origin-bottom -translate-x-1/2 -translate-y-full rotate-(--lean) transition-[rotate] will-change-[rotate] duration-150 ease-out motion-reduce:transition-none";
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
          aria-label={tr("Drawing canvas", "手绘画布")}
          className="relative block size-full cursor-none touch-none rounded-t-lg select-none dark:invert"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerEnter={moveTool}
          onPointerLeave={(event) => moveTool(event, activePointerIdRef.current !== null)}
          onPointerUp={finishGesture}
          onPointerCancel={finishGesture}
          onLostPointerCapture={finishGesture}
        />
        <p
          aria-live="polite"
          className={cn("pointer-events-none absolute inset-x-3 text-center text-caption text-muted-foreground/80", hasStrokes ? "bottom-2" : "top-1/2 -translate-y-1/2")}
        >
          {note && !hasStrokes && !error && <NotebookPenIcon strokeWidth={1.5} className="mx-auto mb-1 box-content size-7 rounded-sm bg-popover p-1 text-muted-foreground/50" />}
          {note && <span className="rounded-sm bg-popover px-1.5 py-0.5 [box-decoration-break:clone]">{note}</span>}
        </p>
        {/* Reaches past the pad's edge, as a hand would. */}
        <div ref={toolRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-0 will-change-transform [--lean:34deg]">
          {eraserActive
            ? <EraserTool className={toolClass} style={{ width: `${ERASER_REACH * 200}%`, minWidth: 14 }} />
            : <PencilTool className={toolClass} style={{ width: 14 }} />}
        </div>
      </div>
      {/* The tools stand below the canvas, clear of the drawing, and never come or go. */}
      <div className="flex items-center gap-0.5 border-t p-1">
        {tool(tr("Undo", "撤销"), <UndoIcon />, { disabled: !canUndo, onClick: undo })}
        {tool(tr("Redo", "重做"), <RedoIcon />, { disabled: !canRedo, onClick: redo })}
        {tool(tr("Eraser", "橡皮擦"), <EraserIcon />, { disabled: !hasStrokes && !eraserActive, "aria-pressed": eraserActive, onClick: () => setEraserActive((v) => !v) })}
        {tool(tr("Clear", "清除"), <ClearIcon />, { disabled: !hasStrokes, onClick: clear })}
        {tool(expanded ? tr("Smaller", "缩小") : tr("Larger", "放大"), expanded ? <MinimizeIcon /> : <MaximizeIcon />, { className: "ms-auto max-sm:hidden", onClick: () => { hoverRectRef.current = null; setExpanded((v) => !v); } })}
        {/* On a phone the pad covers most of the screen. Closing sits well away from clearing. */}
        {tool(tr("Close", "关闭"), <XIcon />, { className: "ms-auto sm:hidden", onClick: onClose })}
      </div>
    </div>
  );
}
