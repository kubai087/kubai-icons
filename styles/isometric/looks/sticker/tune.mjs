// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// What single icons ask for beside the shared limits. marks, bodies: how many groups of drawn details and of small bodies they
// keep; lines: how many white lines; dense: may keep a group of many; off: parts or details left out; on: parts or details that always
// stay; stand: whether the plate is drawn; sign: whether thin raised shapes turn white; white: parts whose bodies turn white; as: the role that the flat shapes of a part take; paint: bodies, by their number, that are 'white', 'ink' or 'none' (left out); frame: lines that stand by themselves are bars with an outline, and those thinner than this are left out; clear: what lies behind an opening shows through it; cloud: its first thick body is a cloud, which gets deeper dents.
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
export const TUNE = {
  ...each('cloud cloud-download cloud-check cloud-lock cloud-sync cloud-off cloud-alert cloud-backup cloud-cog cloud-x cloud-rain cloud-lightning', { cloud: true }),
  ...each('cloud-sun cloud-moon', { cloud: true }), 'cloud-snow': { cloud: true, stand: true },
  ...each('file-check file-plus file-search file-lock file-code file-audio file-video file-warning file-down file-spreadsheet', { off: [1, 2] }),
  ...each('folder-check folder-lock folder-plus folder-search', { off: [0] }), 'folder-open': { off: [1] },
  ...each('file-chart file-image', { off: [1] }),
  container: { off: [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
  'memory-stick': { off: [1] },
  'server-rack': { marks: 4 },
  'iot-module': { off: [12] },
  'solar-panel': { on: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23] },
  map: { off: [1, 4, 5, 6] },
  'map-pin': { off: [0, 1] },
  video: { on: [3] },
  stethoscope: { stand: true },
  vault: { off: [0, 1, 2, 3] },
  castle: { off: [3, 4] },
  hotel: { off: [2, 3, 4] },
  'traffic-light': { on: [2, 5, 8], white: ['lamp0', 'lamp1', 'lamp2'] },
  headset: { stand: true },
  ...each('transmission-tower radio-tower', { frame: 2.2 }), ...each('crane generator water-tank stairs bus-stop iv-drip ferris-wheel', { frame: 2 }),
  hanger: { off: [2] },
  wheelchair: { off: [0, 1] },
  'projector-screen': { off: [3] },
  'weather-station': { on: [6] },
  drone: { off: [1, 3, 5, 7], sign: false },
  target: { sign: false },
  password: { on: [3] },
  certificate: { on: ['seal'] }
};

// The bodies that set an icon apart at a small size, in white or ink against the sweep of the rest.
const paint = (names, white = [], ink = [], none = []) => names.split(' ').forEach((n) => { TUNE[n] = { ...TUNE[n], paint: Object.fromEntries([...white.map((i) => [i, 'white']), ...ink.map((i) => [i, 'ink']), ...none.map((i) => [i, 'none'])]) }; });
paint('trending-up', [4]);
paint('chart-scatter', [3, 4, 5, 6, 7]);
paint('git-merge git-pull-request git-branch workflow sliders', [1, 2, 3]);
paint('mesh-network', [2, 4, 6]);
paint('iot', [0, 1, 3, 4]);
paint('weather-station', [7, 8, 9]);
paint('road', [5, 6]);
paint('bridge', [0, 1, 5, 6]);
paint('circuit-board', [1], [0]);
paint('star', [], [], [0, 1]);
paint('ship-wheel', [11, 12, 13, 14]);
paint('anchor', [2, 3]);
paint('toggle cloud-off shield-off', [1]);
paint('bell-off podium', [3]);
paint('edge-computing navigation shower timer', [2]);
paint('printer-3d', [4]);
paint('range-hood', [0, 2]);
paint('battery-low', [2, 3]);
paint('battery-medium', [2, 3, 4]);
paint('glass-water component', [3]);
paint('shovel', [0]);
paint('map', [1]);
paint('smart-speaker', [], [1]);
paint('smart-valve ceiling-fan', [4]);
paint('burger', [3], [2]);
paint('sun', [10]);
paint('earbuds', [2, 5]);
paint('bowling', [0, 1]);
paint('golf-flag joystick', [2]);
paint('users user-group', [1, 3, 5]);
paint('usb cloud-lightning', [0]);
paint('gamepad', [1, 2, 3, 4, 5]);
paint('battery-full', [2, 3, 4, 5]);
paint('battery-charging', [2, 3, 4]);
paint('faucet', [5]);
paint('cloud-moon', [1]);
paint('construction', [7, 9]);
paint('chart-candlestick', [4, 10]);
paint('lipstick', [3]);
paint('calculator', [1, 2, 3, 4, 5, 6, 7, 8, 9]);
paint('toaster', [2, 3, 4, 5]);
paint('forklift', [13]);
paint('sailboat signpost', [2]);
paint('sofa', [5, 6]);
paint('armchair', [4]);
paint('bed', [3, 4]);
paint('chair', [6]);
paint('heater', [3, 5, 7]);
paint('hospital-bed', [11]);
paint('cloud-sun', [9]);
for (const [n, o] of Object.entries({
  blockchain: { frame: 2 }, turntable: { frame: 2 }, crate: { clear: true }, 'floor-plan': { clear: true }, 'barcode-scanner': { stand: true, on: [0, 1] }, browser: { on: [0, 6] }, elevator: { off: [1, 2], on: [3, 4] },
  'parcel-locker': { marks: 20, on: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20] }, blueprint: { off: [1, 2, 3, 4, 5, 6, 7, 8] }, 'data-center': { on: [10, 11, 12, 13, 14] }, greenhouse: { on: [1, 3, 5, 7, 9] }
})) TUNE[n] = { ...TUNE[n], ...o };
paint('ferris-wheel', [3, 5, 7, 8]);
paint('iv-drip', [3, 5]);
paint('lifebuoy', [0, 4, 7, 3]);
paint('test-tubes', [3, 4, 5]);
paint('heat-sink', [3, 5, 7]);
paint('blockchain', [1]);
paint('app-grid', [0, 6, 7], [4]);
paint('conveyor', [4]);
paint('crane', [5, 7]);
paint('excavator', [14]);
paint('crate', [3, 5]);
paint('shelf', [3, 7, 10]);
paint('fire-hydrant', [4, 6]);
paint('greenhouse', [3, 4, 6, 7, 8]);
paint('turntable', [], [6]);
paint('kanban', [], [1, 4, 6], [2, 3, 5]);
paint('elevator', [1, 2]);
paint('floor-plan', [1, 3, 5], [4]);
paint('treadmill', [], [1]);
paint('satellite', [1]);

// What moves in an icon stays in it, so that the motion is that of the object and not of the whole icon.
for (const [names, ...parts] of [
  ['cctv desktop smoke-detector train locker power-strip turnstile', 'lamp'], ['lightbulb', 'glow'], ['pos-terminal', 'card'], ['router', 'lamp0', 'lamp1', 'lamp2', 'lamp3'], ['landmark', 'seal'], ['droplet', 'ring0', 'ring1'],
  ['radio', 'dial'], ['faucet', 'water'], ['mouse', 'wheel'], ['electricity-meter', 'bolt'], ['projector-screen', 'pull'], ['music-player', 'play'], ['hotel', 'star0', 'star1', 'star2'], ['building-office', 'lit0', 'lit1', 'lit2'], ['flashlight', 'beam'],
  ['binoculars', 'glint'], ['blockchain', 'data0', 'data1', 'data2'], ['water-tank', 'level'], ['vending-machine', 'row0', 'row1', 'row2'], ['bus-stop', 'sign'], ['iv-drip', 'drop'], ['piano', 'key'], ['stadium', 'light'], ['floor-plan', 'door'],
  ['solar-panel', ...[0, 1, 2].flatMap((v) => [0, 1, 2, 3].map((u) => `cell${u}${v}`))]
]) for (const n of names.split(' ')) TUNE[n] = { ...TUNE[n], on: [...(TUNE[n]?.on ?? []), ...parts] };
for (const n of ['droplet', 'faucet', 'flashlight']) TUNE[n] = { ...TUNE[n], stand: true };
for (const n of ['power-strip', 'bus-stop']) TUNE[n] = { ...TUNE[n], sign: false };
// Lamps that go out: the lit body is white over the unlit one.
paint('taxi', [6]);
paint('police-car', [7, 8]);
paint('ambulance', [9, 10]);
paint('fire-truck', [8, 9]);
paint('transmission-tower', [4, 5, 8, 9], [2, 3, 6, 7]);
TUNE.stairs = { ...TUNE.stairs, on: [0, 1, 2, 3, 4].map((i) => `step${i}`) };
paint('smoke-detector', [4], [3]);
paint('hospital', [4]);
for (const n of ['barrier-gate', 'scaffold', 'chart-candlestick', 'neural-network', 'flip', 'eraser']) TUNE[n] = { ...TUNE[n], stand: true };
for (const n of ['scaffold', 'crane']) TUNE[n] = { ...TUNE[n], frame: 1.3 };
TUNE.barcode = { on: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
TUNE.equalizer = { on: Array.from({ length: 17 }, (_, i) => i) };
TUNE['video-wall'] = { on: [5, 9, 10, 11] };
TUNE.dice = { ...TUNE.dice, on: [3, 4, 5] };
// Signals, lamps and levels that would not be seen to go out, or to fill, in a role of their own.
for (const [n, as] of Object.entries({ antenna: { wave: 'white' }, 'radio-tower': { wave: 'white' }, 'bell-ring': { wave: 'white' }, 'progress-bar': { fill0: 'white', fill2: 'white' }, cctv: { lamp: 'black' }, 'office-desk': { screen: 'white' }, 'building-office': { lit0: 'black', lit1: 'black', lit2: 'black' } })) TUNE[n] = { ...TUNE[n], as };
paint('scaffold', [4, 6], [5]);
TUNE['shopping-bag'] = { white: ['handles'] };
TUNE['car-front'] = { white: ['lamps'] };
TUNE.lock = { clear: true };
TUNE.banknote = { lines: 9, marks: 6, dense: true, on: Array.from({ length: 30 }, (_, i) => i) };
TUNE.blocks = { on: Array.from({ length: 14 }, (_, i) => i) };
TUNE['power-strip'] = { ...TUNE['power-strip'], on: Array.from({ length: 12 }, (_, i) => i) };
TUNE['rice-cooker'] = { ...TUNE['rice-cooker'], on: [0, 1, 2, 3, 4] };
TUNE.tram = { ...TUNE.tram, as: { pole: 'white' } };
TUNE.turntable = { ...TUNE.turntable, as: { disc: 'white' } };
paint('factory', [3, 4, 5]);
paint('matrix', [1, 5, 9]);
paint('remote', [2]);
for (const n of 'charger fire-extinguisher ev-charger power-strip network-switch gantry-crane radio treadmill'.split(' ')) TUNE[n] = { ...TUNE[n], frame: 1.6 };
TUNE.bridge = { ...TUNE.bridge, frame: 2, on: [0, 5] };
paint('lightbulb', [], [], [2, 4, 6]);
