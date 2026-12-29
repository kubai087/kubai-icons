import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
import type { ColorValue, View, ViewProps } from 'react-native';
import type { Svg, SvgProps } from 'react-native-svg';
import type { KubaiIconData, KubaiLineVariant } from 'kubai-icons';

export interface KubaiIconProps extends Omit<SvgProps, 'ref' | 'color' | 'width' | 'height' | 'viewBox' | 'children' | 'fill' | 'stroke' | 'strokeWidth'> {
  /** Width and height. Default 24. */
  size?: number;
  /** The colour the icon is drawn in. Default black: React Native has no surrounding text colour to follow. */
  color?: ColorValue;
  /** Ink of the badge: any colour, or 'semantic' for its own colour (green add, red remove …). Default: the icon's colour. */
  badgeColor?: ColorValue | 'semantic';
  /** The light tone. Default: `color` mixed with white. */
  lightColor?: ColorValue;
  /** Plays the motion from your own state: in while it is true, and back when it turns false. */
  active?: boolean;
  /** Plays the motion once each time this value changes, such as a count of unread messages. */
  trigger?: string | number | boolean | null;
  /** Whether a tap on the icon, or on the KubaiMotionArea round it, plays the motion. `active` and `trigger` take its place. Default true. */
  interactive?: boolean;
  /** What a screen reader says. Without it the icon is decoration, and is passed over. */
  accessibilityLabel?: string;
}
export interface KubaiLineIconProps extends KubaiIconProps {
  /** The stroke width on a 24-unit grid, any width above 0. Default 2. */
  strokeWidth?: number;
  /** 'outline' (default), 'line-duo', 'fill' or 'solid-tint'. */
  variant?: KubaiLineVariant;
  /** What the light tones of 'line-duo' and 'solid-tint' are mixed with. Default white. */
  background?: ColorValue;
}
export type KubaiIconComponent = ForwardRefExoticComponent<KubaiIconProps & RefAttributes<Svg>>;
export type KubaiLineIconComponent = ForwardRefExoticComponent<KubaiLineIconProps & RefAttributes<Svg>>;
/** Draws an icon from its data, such as one of `kubai-icons/line/icons/*`. */
export declare const KubaiIcon: ForwardRefExoticComponent<KubaiLineIconProps & { icon: KubaiIconData } & RefAttributes<Svg>>;
/** Makes a named component for one icon. */
export declare function createKubaiIcon(displayName: string, icon: KubaiIconData): KubaiLineIconComponent;

export interface KubaiMotionAreaProps extends ViewProps {
  /** Whether the icons play. Turn it off with a disabled button. Default true. */
  enabled?: boolean;
  children?: ReactNode;
}
/** Plays the motion of the icons inside it when any part of it is tapped, such as a button with an icon and a label. */
export declare const KubaiMotionArea: ForwardRefExoticComponent<KubaiMotionAreaProps & RefAttributes<View>>;
