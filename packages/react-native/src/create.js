'use client';
// React Native binding. The markup and the motion are those of kubai-icons; tree.js draws them
// with react-native-svg.
import { createContext, createElement, forwardRef, useContext, useEffect, useId, useMemo, useReducer, useRef } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { Svg } from 'react-native-svg';
import { animate, lineIconMarkup } from 'kubai-icons/runtime';
import { channels, hex } from './paint.js';
import { drawTree, parse } from './tree.js';

// How long a two-tone icon's motion runs, in ms: the core's duoDuration, which its runtime does not
// export. tests/react-native.test.js holds the two together.
const steps = (move) => Math.max(1, ...Object.entries(move).map(([k, v]) => (k !== 'o' && Array.isArray(v) ? v.length : 1)));
export const duration = (icon) => icon.ms ?? 480 + 110 * (Math.max(1, ...Object.values(icon.moves || {}).map(steps)) - 1);

// The system's setting to reduce motion, read once and then followed.
let reduced = false, following = false;
function followReducedMotion() {
  if (following) return;
  following = true;
  AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduced = v; }, () => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { reduced = v; });
}

/** How far a finger may move, in points, for a touch to still be a tap. */
const SLOP = 10;
/** Our handlers, each followed by the one the app gave for the same event. */
const beside = (own, given) => Object.fromEntries(Object.entries(own).map(([k, f]) => [k, given[k] ? (e) => { f(e); given[k](e); } : f]));

/**
 * Handlers that report taps and a mouse coming and going. They only watch: they never become the
 * touch responder, so the buttons and lists around get their touches as usual.
 */
function watch(tapped, hovered) {
  let down = null;
  return {
    onTouchStart({ nativeEvent: e }) { down = (e.touches?.length ?? 1) > 1 ? null : [e.pageX, e.pageY]; },
    onTouchMove({ nativeEvent: e }) { if (down && Math.hypot(e.pageX - down[0], e.pageY - down[1]) > SLOP) down = null; },
    onTouchEnd() { const tap = down; down = null; if (tap) tapped(); },
    onTouchCancel() { down = null; },
    onPointerEnter({ nativeEvent: e }) { if (e.pointerType === 'mouse') hovered(true); },
    onPointerLeave({ nativeEvent: e }) { if (e.pointerType === 'mouse') hovered(false); }
  };
}

const Area = createContext(null);

/** Plays the motion of the icons inside it when any part of it is tapped, such as a button with an icon and a label. */
export const KubaiMotionArea = forwardRef(function KubaiMotionArea({ enabled = true, children, ...rest }, ref) {
  const icons = useRef(null);
  icons.current ??= new Set();
  const on = useRef(enabled);
  on.current = enabled;
  const own = useMemo(() => watch(
    () => { if (on.current) for (const icon of icons.current) icon.tap(); },
    (over) => { for (const icon of icons.current) icon.hover(over && on.current); }
  ), []);
  return createElement(Area.Provider, { value: icons.current }, createElement(View, { ...rest, ...beside(own, rest), ref }, children));
});

export const KubaiIcon = forwardRef(function KubaiIcon(
  {
    icon, size = 24, color = '#000000', badgeColor, lightColor, background, strokeWidth, variant,
    active, trigger, interactive = true, accessibilityLabel, style, ...rest
  },
  ref
) {
  if (icon.style !== 'duotone' && icon.style !== 'line') throw new Error(`kubai-icons-react-native draws two-tone and line icons; "${icon.name}" is a layered one.`);
  const line = icon.style === 'line';
  // Ids are looked up within one <Svg>, except on the web, where they share the page.
  const own = useId(), id = Platform.OS === 'web' ? `k${own.replace(/[^\w-]/g, '')}` : 'k';
  const markup = line ? lineIconMarkup(icon, { strokeWidth, variant }) : icon.markup;
  const tree = useMemo(() => parse(markup.replace(/__K__/g, id)), [markup, id]);

  // A see-through colour is drawn solid and the icon faded as a whole, so its parts do not show
  // through each other.
  const rgba = channels(color), solid = rgba ? hex(rgba) : color, fade = rgba ? rgba.a : 1;
  const badge = badgeColor === 'semantic' ? icon.tone : badgeColor;
  const vars = useMemo(
    () => ({ currentColor: solid, '--ki-b': badge, '--kd-b': lightColor, '--kl-light': lightColor, '--kl-bg': background }),
    [solid, badge, lightColor, background]
  );

  const [, redraw] = useReducer((n) => n + 1, 0);
  const waiting = useRef(false);
  waiting.current = false;
  // What plays the motion, made on the first use: most icons on a screen never move.
  const player = useMemo(() => {
    let ctl = null, back = 0, held = false;
    const go = (on) => {
      if (!ctl) {
        if (!on) return;
        ctl = animate(tree, icon, { variant });
      }
      // Letting go still counts, or a repeating motion would never end.
      if (on && reduced && line) return;
      ctl.hover(on, reduced);
    };
    const stop = () => { clearTimeout(back); back = 0; };
    return {
      hold(on) { held = on; if (!back) go(on); },
      once() {
        stop();
        go(false);
        go(true);
        // A line icon's motion comes home by itself; a repeating one ends after the cycle it is in.
        back = setTimeout(() => { back = 0; go(held); }, line ? 0 : duration(icon));
      },
      destroy() { stop(); tree.onChange = null; ctl?.destroy(); ctl = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, icon]);
  useEffect(() => {
    followReducedMotion();
    // One new render for all that a frame writes.
    tree.onChange = () => { if (!waiting.current) { waiting.current = true; redraw(); } };
    return () => player.destroy();
  }, [tree, player]);

  useEffect(() => { if (active !== undefined) player.hold(Boolean(active)); }, [active, player]);
  const last = useRef(trigger);
  useEffect(() => {
    if (last.current === trigger) return;
    const first = last.current == null;
    last.current = trigger;
    if (!first && trigger != null && active === undefined) player.once();
  }, [trigger, active, player]);

  const automatic = interactive && active === undefined && trigger == null;
  const area = useContext(Area);
  useEffect(() => {
    if (!area || !automatic) return undefined;
    const listener = { tap: player.once, hover: player.hold };
    area.add(listener);
    return () => { area.delete(listener); };
  }, [area, automatic, player]);
  const touch = useMemo(() => (automatic && !area ? watch(player.once, player.hold) : null), [automatic, area, player]);

  return createElement(Svg, {
    width: size, height: size, viewBox: icon.viewBox, fill: 'none',
    ...(accessibilityLabel
      ? { accessible: true, accessibilityRole: 'image', accessibilityLabel }
      : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' }),
    ...rest, ...(touch && beside(touch, rest)), ref,
    // react-native-svg cuts a size down to a whole number of points; the least size puts the rest back.
    style: size % 1 ? [{ minWidth: size, minHeight: size }, style] : style,
    // Not in the style, which react-native-svg also hands to the group inside: it would fade twice.
    ...(fade < 1 ? { opacity: fade * (rest.opacity ?? 1) } : {})
  }, ...drawTree(tree, vars));
});

/** Makes a named component for one icon. */
export function createKubaiIcon(displayName, icon) {
  const C = forwardRef((props, ref) => createElement(KubaiIcon, { ...props, icon, ref }));
  C.displayName = displayName;
  return C;
}
