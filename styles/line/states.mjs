// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The state registry: which icons have two states, what kind of change it is, and which icons were
// looked at and turned down. An icon is listed when one control shows it and a press turns it into
// its other state (GUIDE.md §5.2). The library makes a toggle of every entry of STATES
// (packages/core/src/line-state.js plays the change).
//
//   node states.mjs                    lists the toggles by kind, then the icons still to be decided
//   node states.mjs --only a,b         asks the questions of §5.2 about these icons
import { pathToFileURL } from 'node:url';

/** How a mark or a tab moves while it fills. Choose the one that says what the object does. */
export const MOVES = {
  beat: '收缩后弹出，填充自下而上，向四周散开短线：心形',
  spin: '收缩并转动一角后弹出，填充自下而上，向四周散开短线：星形',
  pop: '轻微收缩后弹出，填充自下而上：带外框的标记，以及没有明显动作的物体',
  drop: '上端固定，下半部分收短后垂下，填充自上而下：书签、丝带',
  lift: '下沉后抬起，填充自下而上：拇指向上',
  sink: '上抬后压下，填充自上而下：拇指向下',
  press: '提起后按下，填充自上而下：图钉、印章',
  'press-tilt': '沿针尖方向拔起后按下：倾斜的图钉',
  wave: '绕旗杆底部摆动，填充自旗杆一侧开始：旗帜',
  tap: '轻按后回弹，填充自下而上：导航中的一般入口',
  swing: '绕上端左右摆动，填充自上而下：导航中悬挂或提起的物体'
};

/** The kinds of change, and how each one moves. */
export const KINDS = {
  mark: { label: '标记', what: '用户对内容所做的标记，同一图标由线性变为面性', move: '图标按自身的动作收缩、提起或摆动，再回弹到位，填充同时沿一个方向推进；取消时幅度减小，填充收回' },
  select: { label: '选中', what: '导航栏和标签栏中的入口，选中时由线性变为面性', move: '图标轻按后回弹，悬挂的物体左右摆动，填充同时沿一个方向推进' },
  switch: { label: '开关', what: '功能的开启或关闭，关闭时带斜线或采用关闭的外观', move: '沿斜线绘制或擦除，两侧的间隙随之出现或消失；开启后物体播放自身的动效' },
  open: { label: '开合', what: '同一物体的打开或闭合、连接或断开', move: '活动部件按物体的结构运动；朝向观察者打开的部件表现纵深' },
  mode: { label: '互换', what: '图标表示下一步操作或当前视图，点击后变为相反或并列的一种', move: '箭头沿所指方向运动后变为另一个箭头，方向改变的物体在平面内旋转，不同的部件在原处替换' },
  add: { label: '添加', what: '将对象加入列表、购物车或关注，添加后保持已添加的状态', move: '加号收拢，对勾沿书写方向绘制，为角标留出的缺口沿轮廓伸长或缩短' },
  done: { label: '完成反馈', what: '一次性操作完成后显示对勾，随后自动恢复', move: '原图形沿操作的方向离开，随后写出对勾；带角标的图标沿轮廓让出缺口，并写出角标' }
};

// name: { kind, off, on }: the icon shown while the state is off and while it is on. A mark is one
// icon, drawn in its line variant while off and in the fill while on, with the move that suits the
// object (MOVES). hollow: in the fill variant the off state is drawn in lines, since a filled box
// already reads as chosen. move, for the other kinds: what the object does on the way
// (packages/core/src/line-state.js lists the settings): it gives way to another icon (whole, parts), opens (poses)
// or its parts turn into others (pairs). Only an object that opens towards us is drawn in depth.
const mark = (moves) => Object.fromEntries(Object.entries(moves).map(([n, move]) => [n, { kind: 'mark', off: n, on: n, move }]));
const select = (moves) => Object.fromEntries(Object.entries(moves).flatMap(([move, names]) => names.map((n) => [`${n}-tab`, { kind: 'select', off: n, on: n, move }])));
const onOff = (...names) => Object.fromEntries(names.map((n) => [n, { kind: 'switch', off: `${n}-off`, on: n }]));
const pair = (off, on, how) => ({ pairs: [how ? [off, on, how] : [off, on]] });
const swap = (how = {}) => ({ whole: how });
const part = (off, on, how = {}) => ({ parts: [[off, on, how]] });
const add = (...names) => Object.fromEntries(names.map((n) => [`add-${n}`, { kind: 'add', off: `${n}-plus`, on: `${n}-check`, move: part('badge', 'badge') }]));
const mode = (off, on, move) => ({ kind: 'mode', off, on, ...(move ? { move } : {}) });
const done = (off, on, move) => ({ kind: 'done', off, on, ...(move ? { move } : {}) });

// The shackle rises out of the body and swivels on its long leg before it comes to rest open.
const shackle = { poses: { shackle: ['shackle-open V6', 'M8 9L8 4.6C8 2.4 9.1 0.9 10.7 0.9C12.3 0.9 13.4 2.5 13.4 4.8L13.4 6.4'] } };
const SHUT = { // the objects of `open` shut, drawn with the segments of the open ones
  folder: 'M2 6.06C2 4.797 2 3.996 2.498 3.498C2.996 3 3.797 3 5.06 3L7.602 3C8.138 3 8.521 3 8.829 3.148C9.137 3.296 9.376 3.595 9.711 4.013L10.76 5.324C10.983 5.603 11.142 5.803 11.347 5.901C11.553 6 11.808 6 12.165 6L17.05 6C19.093 6 20.389 6 21.195 6.805C22 7.611 22 8.907 22 10.95L22 11L22 11C22 11 22 11 22 11.4C22 12 22 12.5 22 13L22 15.15C22 17.565 22 19.096 21.048 20.048C20.096 21 18.565 21 16.15 21L7.85 21C5.435 21 3.904 21 2.952 20.048C2 19.096 2 17.565 2 15.15Z',
  front: 'M17.25 10L6.75 10L6.75 10',
  leaf: 'M16.5 2C17.163 2 17.799 2.263 18.268 2.732C18.737 3.201 19 3.837 19 4.5L19 22C19 22 19 22 19 22C19 22 19 22 19 22L5 22C5 22 5 22 5 22C5 22 5 22 5 22L5 4.5C5 3.837 5.263 3.201 5.732 2.732C6.201 2.263 6.837 2 7.5 2Z',
  frame: 'M12 2L16.5 2C17.163 2 17.799 2.263 18.268 2.732C18.737 3.201 19 3.837 19 4.5L19 22',
  knob: 'M13.38 13A1.12 1.12 0 1 1 15.62 13A1.12 1.12 0 1 1 13.38 13Z',
  // the cover lies on the pages, hinged at the spine on the left
  book: 'M4 7.4C4 2.54 4.54 2 9.4 2L12.8 2C15.772 2 17.657 2 18.828 3.172C20 4.343 20 6.228 20 9.2L20 14.8C20 17.772 20 19.657 18.828 20.828C17.657 22 15.772 22 12.8 22L8.5 22C4.45 22 4 21.55 4 17.5Z'
};
const twice = (d) => `${d}${d}`;
// The open book as two halves: the pages on the right, the cover on the left.
const BOOK = {
  half: 'M8 8C8 5.5 9.2 4 11 3.6L16.6 3.4C18.2 3.4 19.3 3.4 20.1 4.3C21 5.1 21 6.2 21 7.9L21 15.5C21 17.2 21 18.4 20.1 19.2C19.3 20 18.2 20 16.6 20L11.6 20C9.4 20 8 20.4 8 19.5Z'
    + 'M8 8C8 5.5 8 4 8 3.6L8 1.6C8 1.4 8 1.4 8 1.2C8 1.2 8 1.2 8 1.2L8 22.2C8 22.2 8 22.2 8 22.2C8 22 8 22 8 21.8L8 20C8 20 8 20.4 8 19.5Z',
  open: 'M12 8A3 3 0 0 1 15 5L20.25 5C20.714 5 21.159 5.184 21.487 5.513C21.816 5.841 22 6.286 22 6.75L22 16.25C22 16.714 21.816 17.159 21.487 17.487C21.159 17.816 20.714 18 20.25 18L15 18A3 3 0 0 0 12 21Z'
    + 'M12 8A3 3 0 0 0 9 5L3.75 5C3.286 5 2.841 5.184 2.513 5.513C2.184 5.841 2 6.286 2 6.75L2 16.25C2 16.714 2.184 17.159 2.513 17.487C2.841 17.816 3.286 18 3.75 18L9 18A3 3 0 0 1 12 21Z'
};
// The flap of an envelope passes its top edge, where it stands towards us, and goes on upwards.
const MAIL = {
  env: [
    'M2 9.85C2 7.435 2 5.904 2.952 4.952C3.904 4 5.435 4 7.85 4L10.3 4C10.9 4 11.4 4 12 4C12.6 4 13.1 4 13.7 4L16.15 4C18.565 4 20.096 4 21.048 4.952C22 5.904 22 7.435 22 9.85L22 14.15C22 16.565 22 18.096 21.048 19.048C20.096 20 18.565 20 16.15 20L7.85 20C5.435 20 3.904 20 2.952 19.048C2 18.096 2 16.565 2 14.15Z',
    'M2 10.9C2 9 2 7.9 2.8 7.2C3.6 6.5 4.8 6.5 6.6 6.5L10.3 6.5C10.9 6.5 11.4 6.5 12 6.5C12.6 6.5 13.1 6.5 13.7 6.5L17.4 6.5C19.2 6.5 20.4 6.5 21.2 7.2C22 7.9 22 9 22 10.9L22 14.15C22 16.565 22 18.096 21.048 19.048C20.096 20 18.565 20 16.15 20L7.85 20C5.435 20 3.904 20 2.952 19.048C2 18.096 2 16.565 2 14.15Z'
  ],
  flap: [null, 'M21.2 7.2C19 6.6 16 6.5 12 6.5C8 6.5 5 6.6 2.8 7.2']
};

export const STATES = {
  ...mark({ heart: 'beat', star: 'spin', 'star-tilt': 'spin', bookmark: 'drop', 'thumbs-up': 'lift', 'thumbs-down': 'sink', pin: 'press', 'pin-tilt': 'press-tilt', flag: 'wave', 'flag-triangle': 'wave', 'star-square': 'pop', 'star-circle': 'pop', 'heart-circle': 'pop' }),
  ...select({
    tap: ['home', 'compass', 'user', 'users', 'message-circle', 'clock', 'settings', 'map-pin', 'mail', 'calendar', 'inbox', 'library', 'image', 'folder', 'wallet'],
    swing: ['bell', 'shopping-bag', 'gift']
  }),
  ...onOff('mic', 'video', 'camera', 'webcam', 'headphones', 'bell', 'alarm-clock', 'eye', 'wifi', 'bluetooth', 'locate', 'flashlight', 'lightbulb', 'fan', 'cctv', 'bot', 'webhook', 'shield'),
  'screen-share': { kind: 'switch', off: 'screen-share-off', on: 'screen-share', move: part('mark', 'arrow') },
  volume: { kind: 'switch', off: 'speaker-off', on: 'volume' },
  subtitles: { kind: 'switch', off: 'captions-off', on: 'subtitles' },
  plug: { kind: 'switch', off: 'unplug', on: 'plug' },
  switch: { kind: 'switch', off: 'toggle-left', on: 'toggle', hollow: true, move: { poses: { knob: [] }, sweep: 'right', hz: 1.9, z: 0.6 } },
  checkbox: { kind: 'switch', off: 'square', on: 'checkbox', hollow: true, move: swap({ s: 0.8 }) },

  lock: { kind: 'open', off: 'lock-open', on: 'lock', move: shackle },
  'lock-keyhole': { kind: 'open', off: 'lock-keyhole-open', on: 'lock-keyhole', move: shackle },
  // the front leans forward on its bottom edge, the line on it becoming its upper edge
  folder: { kind: 'open', off: 'folder', on: 'folder-open', move: { poses: { folder: [SHUT.folder], front: [SHUT.front, 'M19.7 10.2L4.6 10.2L3.4 14'] } } },
  mail: { kind: 'open', off: 'mail', on: 'mail-open', move: { poses: MAIL } },
  // the cover turns on the spine, over to the other side
  book: { kind: 'open', off: 'book', on: 'book-open', move: { poses: { book: [twice(SHUT.book), BOOK.half, BOOK.open], spine: ['M4 7.4L4 17.5', 'M8 8L8 19.5'] }, seam: true, wipe: ['pages'], hz: 1.3 } },
  // the leaf swings towards us on its hinges, out of the doorway
  door: { kind: 'open', off: 'door', on: 'door-open', move: { poses: { leaf: [SHUT.leaf], frame: [SHUT.frame], knob: [SHUT.knob] } } },
  link: { kind: 'open', off: 'unlink', on: 'link' },

  play: mode('play', 'pause', swap()),
  'play-circle': mode('play-circle', 'circle-pause', part('tri', 'p1 p2')),
  'play-square': mode('square-play', 'square-pause', part('tri', 'p1 p2')),
  'monitor-play': mode('monitor-play', 'monitor-stop', part('tri', 'sq')),
  record: mode('record', 'stop', swap()),
  repeat: mode('repeat', 'repeat-1', part('', 'one')),
  call: mode('phone', 'phone-hang-up', { ...pair('handset', 'handset', { turn: 135 }), hz: 1.6 }),
  // each arrow goes where it points, and comes back as the other
  maximize: mode('maximize', 'minimize', { parts: [['tl', 'tl', { arrow: true }], ['br', 'br', { arrow: true }]] }),
  expand: mode('expand', 'shrink', { parts: [['a1', 'a1', { arrow: true }], ['a2', 'a2', { arrow: true }]] }),
  // the outer lines cross while the middle one draws in
  menu: mode('menu', 'x', pair('l0 l2', 'x')),
  search: { ...mode('search', 'x', swap({ r: 45 })), hollow: true },
  // the sun goes down as the moon comes up
  theme: mode('sun', 'moon', swap({ r: 60 })),
  'panel-left': mode('panel-left-open', 'panel-left-close', part('chev', 'chev', { arrow: true })),
  'panel-right': mode('panel-right-open', 'panel-right-close', part('chev', 'chev', { arrow: true })),
  'panel-top': mode('panel-top-open', 'panel-top-close', part('chev', 'chev', { arrow: true })),
  'panel-bottom': mode('panel-bottom-open', 'panel-bottom-close', part('chev', 'chev', { arrow: true })),
  chevron: mode('chevron-down', 'chevron-up', part('chev', 'chev', { arrow: true })),
  'chevron-circle': mode('circle-chevron-down', 'circle-chevron-up', part('chev', 'chev', { arrow: true })),
  'chevron-square': mode('square-chevron-down', 'square-chevron-up', part('chev', 'chev', { arrow: true })),
  disclosure: mode('chevron-right', 'chevron-down', pair('chev', 'chev', { turn: 90 })),
  chevrons: mode('chevrons-up-down', 'chevrons-down-up', { parts: [['c1', 'c1', { arrow: true }], ['c2', 'c2', { arrow: true }]] }),
  'chevrons-horizontal': mode('chevrons-left-right', 'chevrons-right-left', { parts: [['c1', 'c1', { arrow: true }], ['c2', 'c2', { arrow: true }]] }),
  unfold: mode('unfold-vertical', 'fold-vertical', { parts: [['a1', 'a1', { arrow: true }], ['a2', 'a2', { arrow: true }]] }),
  'unfold-horizontal': mode('unfold-horizontal', 'fold-horizontal', { parts: [['a1', 'a1', { arrow: true }], ['a2', 'a2', { arrow: true }]] }),
  // the upright stroke of the plus lies down on the other
  fold: mode('plus', 'minus', pair('plus', 'minus')),
  'fold-circle': mode('circle-plus', 'circle-minus', pair('plus', 'minus')),
  'fold-square': mode('plus-square', 'square-minus', pair('plus', 'minus')),
  'sort-letters': mode('arrow-down-a-z', 'arrow-down-z-a', { parts: [['top', 'top'], ['bottom', 'bottom']], delay: 60 }),
  'sort-arrow': mode('arrow-down', 'arrow-up', part('arrow', 'arrow', { arrow: true })),
  // the rows give way to the tiles one after another
  view: mode('list', 'layout-grid', { parts: [['p0 l0', 't0 t1'], ['p1 l1', ''], ['p2 l2', 't2 t3']], delay: 45 }),
  // rows are columns turned through a right angle
  'view-table': mode('rows', 'columns', pair('h', 'v1 v2', { turn: 90 })),
  'view-split': mode('square-split-horizontal', 'square-split-vertical', part(null, null, { spin: 90 })),
  'view-gallery': mode('gallery-horizontal', 'gallery-vertical', part(null, null, { spin: 90 })),
  group: mode('ungroup', 'group'),
  session: mode('log-in', 'log-out', { parts: [['door', 'door', { draw: true }], ['arrow', 'arrow', { spin: 0 }]] }),
  // the device turns and stays; the outline of where it was comes up on its other side
  orientation: mode('rotate-to-landscape', 'rotate-to-portrait', { pairs: [['phone', 'phone', { turn: 90 }], ['after', 'after', { ghost: true }], ['arrow', 'arrow', { ghost: true }]], hz: 1.5, z: 0.68 }),
  'phone-orientation': mode('smartphone', 'smartphone', { turn: 90, hz: 1.5, z: 0.64 }),
  'tablet-orientation': mode('tablet', 'tablet', { turn: 90, hz: 1.5, z: 0.64 }),
  'frame-orientation': mode('rectangle-vertical', 'rectangle-horizontal', { ...pair('shape', 'shape', { turn: 90 }), hz: 1.5, z: 0.64 }),

  add: { kind: 'add', off: 'plus', on: 'check', move: swap() },
  'add-circle': { kind: 'add', off: 'circle-plus', on: 'circle-check', move: part('plus', 'check') },
  'add-square': { kind: 'add', off: 'plus-square', on: 'checkbox', move: part('plus', 'check') },
  'add-bookmark': { kind: 'add', off: 'bookmark-plus', on: 'bookmark-check', move: part('plus', 'check') },
  'add-list': { kind: 'add', off: 'list-plus', on: 'list-check', move: part('mark', 'mark') },
  ...add('user', 'user-round', 'shopping-cart', 'shopping-bag', 'bell', 'alarm-clock', 'calendar', 'clock', 'file', 'folder', 'image', 'mail', 'map-pin', 'book', 'credit-card'),

  // the check is written where the icon was
  copy: done('copy', 'check', swap()),
  'copy-link': done('link', 'check', swap()),
  paste: done('clipboard', 'clipboard-check', part('l1 l2', 'check')),
  // the icon leaves the way its arrow points
  download: done('download', 'check', swap({ y: 4 })),
  upload: done('upload', 'check', swap({ y: -4 })),
  'download-cloud': done('cloud-download', 'cloud-check', part('mark', 'mark', { go: [0, 4] })),
  'upload-cloud': done('cloud-upload', 'cloud-check', part('mark', 'mark', { go: [0, -4] })),
  'sync-cloud': done('cloud-sync', 'cloud-check', part('mark', 'mark', { go: [0, 0], r: 180 })),
  'download-file': done('file-down', 'file-check', { badge: 'l1 l2 badge' }),
  // the plane flies off, and comes back the way it went
  send: done('send', 'check', swap({ x: 9, y: -9, s: 0.5 })),
  save: done('save', 'check', swap()),
  print: done('printer', 'printer-check', { badge: 'badge' }),
  pay: done('credit-card', 'credit-card-check', { badge: 'badge' })
};

/**
 * The hover motion of a toggle, [off, on], where it is not the icon's own: hover answers the pointer
 * and leaves the other state to the click. A slash is not drawn again, a check is not taken away, and
 * an object that would open, slide or turn over on hover only stirs.
 */
const stir = (on, how) => ({ t: 'keys', on, ms: 320, ...how });
const nod = { t: 'bounce', on: 'all', o: [12, 22], amp: 0.5 }, along = (on, k, v) => stir(on, { [k]: [v, -v / 4] });
const tilt = (r, on = 'all', o = [12, 12]) => stir(on, { o, r: [r, -r / 3] });
const HOVER = {
  eye: [stir(['eye', 'iris', 'far'], { o: [12, 12], s: [0.94] }), stir(['iris'], { o: [12, 12], s: [0.78, 1.06] })],
  wifi: [stir([['a1'], ['a2'], ['a3']], { by: true, stagger: 80, a: [0.6] }), stir([['a1'], ['a2'], ['a3']], { by: true, stagger: 80, a: [0.4] })],
  volume: [null, stir([['w1'], ['w2'], ['w3']], { by: true, stagger: 80, a: [0.4] })],
  flashlight: [stir(['rays'], { a: [0.6] }), stir(['rays'], { a: [0.5] })],
  switch: [along(['knob'], 'x', 1), along(['knob'], 'x', -1)],
  lock: [along(['shackle-open'], 'y', -0.8), { t: 'shake', on: 'all', x: 0.6, ms: 360 }],
  'lock-keyhole': [along(['shackle-open'], 'y', -0.8), { t: 'shake', on: 'all', x: 0.6, ms: 360 }],
  folder: [nod, null],
  mail: [nod, nod],
  book: [nod, null],
  door: [along(['knob'], 'y', 1), stir(['leaf', 'knob'], { o: [12, 12], gx: [0.92, 1.01] })],
  link: [null, [along(['left'], 'x', 0.5), along(['right'], 'x', -0.5)]],
  'panel-left': [along(['chev'], 'x', 1.2), along(['chev'], 'x', -1.2)],
  'panel-right': [along(['chev'], 'x', -1.2), along(['chev'], 'x', 1.2)],
  'panel-top': [along(['chev'], 'y', 0.8), along(['chev'], 'y', -0.8)],
  'panel-bottom': [along(['chev'], 'y', -0.8), along(['chev'], 'y', 0.8)],
  'fold-circle': [null, stir(['minus'], { o: [12, 12], sx: [0.6, 1.04] })],
  'fold-square': [null, stir(['minus'], { o: [12, 12], sx: [0.6, 1.04] })],
  orientation: [tilt(8, ['phone'], [7.5, 16.5]), tilt(-8, ['phone'], [7.5, 16.5])],
  'phone-orientation': [tilt(8), tilt(-8)],
  'tablet-orientation': [tilt(8), tilt(-8)],
  'frame-orientation': [tilt(8), tilt(-8)],
  download: [along(['shaft', 'head'], 'y', 1.2), null],
  upload: [along(['shaft', 'head'], 'y', -1.2), null],
  send: [stir('all', { x: [1, -0.25], y: [-1, 0.25] }), null]
};
/** The hover motions of the toggle `name`, given those of its two icons; null when they are the icons' own. */
export function hoverOf(name, fx) {
  const { kind } = STATES[name];
  const own = fx.map((given, i) => {
    if (HOVER[name]?.[i]) return HOVER[name][i];
    if (!given || !['switch', 'add', 'done'].includes(kind)) return null;
    const list = [].concat(given), lost = (e) => e.t === 'draw' && (i || e.on.includes('slash'));
    if (!list.some(lost)) return null;
    const left = list.filter((e) => !lost(e));
    return left.length ? left : stir(list.find(lost).on, { oBadge: true, s: [0.84, 1.05] });
  });
  return own.some(Boolean) ? own : null;
}

/** Icons looked at that get no toggle, by the reason. A new icon goes here or into STATES. */
export const SINGLE = [
  { why: '取消标记时，标记由面性恢复为线性，不替换为带斜线的图标', icons: ['star-off', 'bookmark-off', 'flag-off', 'pin-off'] },
  { why: '表示不可用、不存在或禁止等情况，不是可切换的功能', icons: ['cloud-off', 'pen-off', 'phone-off', 'message-square-off', 'message-circle-off', 'megaphone-off', 'lock-off', 'monitor-off', 'mouse-off', 'tv-off', 'music-off', 'image-off', 'credit-card-off', 'calendar-off', 'timer-off', 'droplet-off', 'umbrella-off', 'zap-off', 'wine-off', 'map-pin-off', 'navigation-off', 'parking-off', 'ev-charger-off', 'bug-off', 'dna-off', 'flask-off', 'ear-off', 'circle-off', 'git-pull-request-closed'] },
  { why: '两个操作需要同时提供，应并列显示，不是同一控件的两种状态', icons: ['zoom-in', 'zoom-out', 'map-pin-minus', 'map-plus', 'map-minus', 'folder-minus', 'book-minus', 'book-x', 'bring-to-front', 'send-to-back', 'undo', 'redo', 'skip-back', 'skip-forward'] },
  { why: '两个不同的物体', icons: ['car', 'taxi'] },
  { why: '同一状态的另一种画法，切换时采用主要画法', icons: ['eye-closed', 'circle-stop', 'bell-circle', 'link-2', 'volume-x', 'layout-list'] },
  { why: '表示正在发生的事件或测得的数值，由程序显示，不由用户切换', icons: ['bell-ring', 'battery-charging', 'battery-empty', 'battery-low', 'battery-medium', 'wifi-low', 'wifi-high', 'signal-zero', 'signal-low', 'signal-medium', 'signal-high', 'volume-1', 'volume-2', 'hand', 'hand-grab', 'loader'] },
  { why: '仅有一种状态的物体或操作', icons: [] }
];

/** What to ask about a new icon. The first yes names its kind. */
export const QUESTIONS = [
  ['mark', '是否用于标记内容，且可以取消？（收藏、点赞、置顶）'],
  ['select', '是否常用作导航栏或标签栏的入口？（首页、消息、设置）'],
  ['switch', '是否表示可开启或关闭的功能，且两种状态均需明确显示？（麦克风、通知、字幕）'],
  ['open', '物体是否可以打开和闭合，且两种外观均会在界面中出现？（锁、文件夹、门）'],
  ['add', '是否将对象加入列表、购物车或关注，且添加后保持该状态？（加入购物车、关注）'],
  ['done', '是否为一次性操作，完成后需要短暂提示？（复制、下载、发送）'],
  ['mode', '点击后，同一位置是否变为相反的操作，或切换到另一种视图、方向？（播放与暂停、列表与网格、横屏与竖屏）']
];

const decided = () => new Set([...Object.entries(STATES).flatMap(([, { off, on }]) => [off, on]), ...SINGLE.flatMap((g) => g.icons)]);
/** Whether an icon's name or its preview swap says it may have a second state. */
const suspect = (name, icon) => /-(off|open|close|closed)$/.test(name) || Boolean(icon.swap);

/** What is wrong with the registry, and the icons it has yet to decide: those that look like a state, and every one of `fresh`. */
export function checkStates(icons, { fresh = [] } = {}) {
  const out = [], known = decided();
  for (const [name, { kind, off, on, move }] of Object.entries(STATES)) {
    if (kind === 'mark' && !MOVES[move]) out.push(`states.mjs: "${name}" needs a move for its mark: ${Object.keys(MOVES).join(', ')}`);
    if (!KINDS[kind]) out.push(`states.mjs: "${name}" has no kind "${kind}"`);
    for (const n of [off, on]) if (!icons[n]) out.push(`states.mjs: "${name}" names "${n}", which is not an icon`);
    const one = kind === 'mark' || kind === 'select' || Boolean(move?.turn);
    if (one !== (off === on)) out.push(`states.mjs: "${name}" must be ${one ? 'one icon' : 'two icons'}`);
  }
  const states = new Set(Object.values(STATES).flatMap(({ off, on }) => [off, on]));
  for (const { icons: list } of SINGLE) for (const n of list) {
    if (!icons[n]) out.push(`states.mjs: SINGLE lists "${n}", which is not an icon`);
    if (states.has(n)) out.push(`states.mjs: "${n}" is both in STATES and in SINGLE`);
  }
  for (const [name, icon] of Object.entries(icons)) {
    if (!known.has(name) && (suspect(name, icon) || fresh.includes(name))) out.push(`${name}: decide whether it has two states (GUIDE.md §5.2): add it to STATES or, with the reason, to SINGLE in states.mjs`);
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ICONS } = await import('./icons.mjs');
  const at = process.argv.indexOf('--only'), only = at > 0 ? (process.argv[at + 1] ?? '').split(',').filter(Boolean) : [];
  for (const n of only) {
    if (!ICONS[n]) throw new Error(`No icon named ${n}.`);
    const own = Object.entries(STATES).filter(([, s]) => s.off === n || s.on === n), no = SINGLE.find((g) => g.icons.includes(n));
    console.log(`${n}（${ICONS[n].label}）：${own.length ? own.map(([k, s]) => `${KINDS[s.kind].label} ${k}（${s.off} → ${s.on}）`).join('，') : no ? `不提供状态切换：${no.why}` : '未归类'}`);
    if (!own.length && !no) for (const [kind, ask] of QUESTIONS) console.log(`  ${KINDS[kind].label}：${ask}`);
  }
  if (!only.length) for (const [kind, { label, what }] of Object.entries(KINDS)) console.log(`${label}（${what}）\n  ${Object.entries(STATES).filter(([, s]) => s.kind === kind).map(([n]) => n).join(' ')}`);
  const left = checkStates(ICONS, { fresh: only });
  if (left.length) { console.error(left.join('\n')); process.exitCode = 1; }
}
