// react-native-svg as plain <svg> elements, so a test can read what was drawn.
import { createElement, forwardRef } from 'react';
import { seen } from './react-native.js';

const host = (tag) => function Host({ children, transform, strokeDasharray, ...props }) {
  return createElement(tag, {
    ...props,
    ...(transform ? { transform: `matrix(${transform.join(' ')})` } : {}),
    ...(strokeDasharray ? { strokeDasharray: strokeDasharray.join(' ') } : {})
  }, children);
};
export const Circle = host('circle'), ClipPath = host('clipPath'), Defs = host('defs'), G = host('g'), Mask = host('mask'), Path = host('path'), Rect = host('rect');
export const Svg = forwardRef(function Svg({ children, testID, width, height, viewBox, ...props }, ref) {
  seen[testID] = props;
  return createElement('svg', { ref, width, height, viewBox, 'data-testid': testID }, children);
});
