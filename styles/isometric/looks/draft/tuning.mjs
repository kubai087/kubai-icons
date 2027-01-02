// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// What an icon sets itself where the rule of the material picks less well: the role that carries the accent, and
// whether the plate under it shows, and how much smaller it is drawn to leave room for its motion.
const SETS = {
  'body:white': 'light-switch bell vault lightbulb fitness-band plug hair-dryer dice mail inbox ceiling-fan filing-cabinet heart',
  'body:white*': 'hospital',
  'body:main': 'certificate cctv shower siren greenhouse home navigation wind-turbine star chart-radar triangle-ruler',
  'body:main*': 'clock battery-low battery-medium battery-full',
  'body:lite': 'chart-funnel filing-cabinet iot battery-charging sun',
  'body:black': 'map', 'body:black*': 'metronome',
  'floor:white': 'socket smart-plug moon message-square wristwatch',
  'floor:lite': 'cocktail', 'floor:mark': 'range-hood',
  'mark:white': 'snowflake radiation ring-light container gem scooter globe plane lamp-ceiling smart-hub sparkles',
  'mark:lite': 'wine smart-speaker traffic-light send solar-panel elevator desk-lamp',
  'mark:mark': 'warehouse target heater', 'mark:black': 'basketball'
};
export const ACCENT = Object.fromEntries(Object.entries(SETS).flatMap(([key, names]) => names.split(' ').map((n) => [n, key])));
// Icons whose pieces would stand apart without the plate under them.
export const BASE = new Set('stadium ar-view typography chart-candlestick scaffold crane flip eraser'.split(' '));
export const ROOM = { rocket: .96, 'wind-turbine': .95, 'map-pin': .97, 'id-badge': .98, tag: .98, 'air-purifier': .98 };
