import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui';

import '../easing.dart';
import '../motion_driver.dart';
import '../packed.dart';
import '../svg.dart';
import 'line_data.dart';
import 'line_motion.dart';
import 'line_playback.dart';
import 'line_renderer.dart';
import 'line_scene.dart';

// A line icon with two states, and the change from one to the other. The change is recorded from
// the web's state engine (packages/core/src/line-state.js) by tools/line-film.mjs, which also
// describes the format: tracks of values over time, read here at any moment.

final Map<String, LineToggle> _toggles = {};

/// The states and changes of [icon], read once.
LineToggle lineToggle(KubaiLineToggleData icon) => _toggles[icon.name] ??= LineToggle(icon, unpack(icon.film));

/// An icon with two states: the line icons it shows at rest and the films of its changes.
class LineToggle {
  /// Reads the data tools/flutter.mjs writes.
  LineToggle(KubaiLineToggleData icon, Map<String, Object?> json)
    : icons = [lineIcon(icon.off), lineIcon(icon.on)],
      turn = (json['turn'] as num? ?? 0).toDouble(),
      back = (json['back'] as num?)?.toInt(),
      staysOn = json['kind'] == 'select' || json['back'] != null,
      _drawn = [
        for (final v in json['v'] as List<Object?>? ?? const ['', '']) v! as String,
      ],
      _hover = [
        for (final fx in json['hover'] as List<Object?>? ?? const [null, null])
          fx == null ? null : [for (final f in fx as List<Object?>) f! as Map<String, Object?>],
      ],
      _tracks = [for (final t in json['t']! as List<Object?>) _numbers(t)],
      _shapes = [
        for (final d in json['d']! as List<Object?>) [for (final s in d! as List<Object?>) _Stretch(s! as List<Object?>)],
      ],
      _films = [
        for (final v in json['f']! as List<Object?>)
          [
            for (final g in v! as List<Object?>) [for (final f in g! as List<Object?>) LineFilm(f! as Map<String, Object?>)],
          ],
      ];

  /// The icons of the off and the on state.
  final List<LineIcon> icons;

  /// Degrees the on state is turned by.
  final double turn;

  /// Milliseconds after which a tap is taken back.
  final int? back;

  /// Whether a tap on it while it is on leaves it on: the entry of the current page stays chosen,
  /// and something done is done again.
  final bool staysOn;
  final List<String> _drawn;
  final List<List<Map<String, Object?>>?> _hover;
  final List<List<double>> _tracks;
  final List<List<_Stretch>> _shapes;
  final List<List<List<LineFilm>>> _films;

  /// The film of the change from the state [from] whose geometry is nearest [stroke], a tie going to
  /// the regular one.
  LineFilm film(KubaiLineVariant variant, double stroke, {required bool from}) {
    const widths = [1.5, 2.0, 2.5];
    var best = 1;
    for (final g in const [0, 2]) {
      if ((widths[g] - stroke).abs() < (widths[best] - stroke).abs()) best = g;
    }
    return _films[variant.index][best][from ? 1 : 0];
  }

  /// How a state is drawn when the icon is asked for in [variant].
  KubaiLineVariant variant(KubaiLineVariant variant, {required bool on}) => switch (_drawn[on ? 1 : 0]) {
    'line' when variant == KubaiLineVariant.fill => KubaiLineVariant.outline,
    'fill' => KubaiLineVariant.fill,
    _ => variant,
  };

  /// The values of a track at [ms]; without a track, [rest].
  List<double> read(int? track, double ms, [List<double> rest = const [1]]) {
    if (track == null) return rest;
    final t = _tracks[track], size = rest.length, step = size + 1, n = t.length ~/ step;
    var i = 0;
    while (i < n - 1 && t[(i + 1) * step] <= ms) {
      i++;
    }
    final a = i * step, b = a + step, u = i == n - 1 || ms <= t[a] ? 0.0 : (ms - t[a]) / (t[b] - t[a]);
    return [for (var k = 1; k <= size; k++) u == 0 ? t[a + k] : t[a + k] + (t[b + k] - t[a + k]) * u];
  }

  /// The one value of a track at [ms], 1 without a track.
  double value(int? track, double ms) => track == null ? 1 : read(track, ms)[0];

  /// The commands and the numbers of a shape at [ms].
  (String, List<double>) outline(int shape, double ms) {
    final s = _shapes[shape].lastWhere((s) => s.at <= ms, orElse: () => _shapes[shape].first);
    final to = s.to;
    if (to == null) return (s.commands, s.from);
    final u = value(s.track, ms);
    return (s.commands, [for (var k = 0; k < to.length; k++) s.from[k] + (to[k] - s.from[k]) * u]);
  }

  Path _path(int shape, double ms) {
    final (commands, n) = outline(shape, ms);
    final path = Path();
    var k = 0;
    for (final c in commands.codeUnits) {
      switch (c) {
        case 0x4D: // M
          path.moveTo(n[k], n[k + 1]);
          k += 2;
        case 0x4C: // L
          path.lineTo(n[k], n[k + 1]);
          k += 2;
        case 0x43: // C
          path.cubicTo(n[k], n[k + 1], n[k + 2], n[k + 3], n[k + 4], n[k + 5]);
          k += 6;
        default:
          path.close();
      }
    }
    return path;
  }
}

List<double> _numbers(Object? list) => [for (final n in list! as List<Object?>) (n! as num).toDouble()];

/// A stretch of time in which a shape keeps its commands and moves straight from one outline to
/// another.
class _Stretch {
  _Stretch(List<Object?> json)
    : at = (json[0]! as num).toDouble(),
      commands = json[1]! as String,
      from = _numbers(json[2]),
      to = json.length > 3 ? _numbers(json[3]) : null,
      track = json.length > 4 ? json[4]! as int : null;

  final double at;
  final String commands;
  final List<double> from;
  final List<double>? to;
  final int? track;
}

/// One change.
class LineFilm {
  /// Reads one film.
  LineFilm(Map<String, Object?> json)
    : length = (json['l']! as num).toDouble(),
      calm = (json['c']! as num).toDouble(),
      own = json['o'] == 1,
      views = [for (final v in json['v']! as List<Object?>) FilmView(v! as Map<String, Object?>)];

  /// How long it runs in ms, and when it looks finished.
  final double length, calm;

  /// Whether the new state plays its hover motion afterwards.
  final bool own;

  /// What it draws, back to front.
  final List<FilmView> views;
}

/// One of the two states during a change, or lines that fly off and never run backwards.
class FilmView {
  /// Reads one view.
  FilmView(Map<String, Object?> json)
    : flies = json['s'] == 2,
      state = json['s']! as int,
      m = json['m'] as int?,
      a = json['a'] as int?,
      c = json['c'] as int?,
      items = FilmItem.list(json['i']);

  /// Whether these are lines that fly off.
  final bool flies;

  /// 0 for the off state, 1 for the on state, 2 for lines that fly off.
  final int state;

  /// The tracks of the matrix and the opacity, and the shape it is clipped to.
  final int? m, a, c;

  /// Its paths.
  final List<FilmItem> items;
}

/// A path of a layer: places in the toggle's tracks and shapes, and its paint.
class FilmItem {
  FilmItem._(Map<String, Object?> json)
    : key = json['k']! as String,
      d = json['d']! as int,
      m = json['m'] as int?,
      a = json['a'] as int?,
      w = json['w'] as int?,
      x = json['x'] as int?,
      fill = json['f'],
      stroke = json['s'],
      width = json['b'] == null ? null : _numbers(json['b']),
      evenOdd = json['e'] == 1,
      butt = json['u'] == 1,
      miter = json['j'] == 1,
      masks = [for (final q in json['q'] as List<Object?>? ?? const []) list(q)];

  /// Reads a list of them.
  static List<FilmItem> list(Object? json) => [for (final i in json! as List<Object?>) FilmItem._(i! as Map<String, Object?>)];

  /// The layer's name.
  final String key;

  /// The shape.
  final int d;

  /// The tracks of the matrix, the opacity, the share of the stroke that is drawn, and what its width
  /// is multiplied by.
  final int? m, a, w, x;

  /// The inks: a name, or two and the track of their mix.
  final Object? fill, stroke;

  /// The stroke is `width[0] * stroke + width[1]` wide.
  final List<double>? width;

  // ignore: public_member_api_docs
  final bool evenOdd, butt, miter;

  /// The masks it is drawn through: black hides, white shows again.
  final List<List<FilmItem>> masks;
}

/// A toggle in one variant at one stroke width: both states at rest with their hover motions.
class ToggleLook {
  /// The look of [toggle] in [variant] at [stroke].
  ToggleLook(this.toggle, this.variant, this.stroke)
    : scenes = [for (final (i, icon) in toggle.icons.indexed) LineScene.of(icon, stroke, toggle.variant(variant, on: i == 1))] {
    motions = [for (final (i, icon) in toggle.icons.indexed) LineMotion.of(toggle._hover[i] ?? icon.fx, scenes[i])];
  }

  /// The icon.
  final LineToggle toggle;

  /// The variant asked for.
  final KubaiLineVariant variant;

  /// The stroke width.
  final double stroke;

  /// The off and the on state.
  final List<LineScene> scenes;

  /// Their hover motions.
  late final List<LineMotion> motions;

  /// The change from the state [from].
  LineFilm film({required bool from}) => toggle.film(variant, stroke, from: from);
}

/// What a toggle shows at a moment: a state, [hover] ms into its hover motion, or [at] ms into the
/// change from it, [age] ms after that began. A hover motion the change cut short is then under it.
typedef ToggleStage = ({bool state, double? at, double age, double? hover});

/// A stretch of a change in one direction: where and when it started, which way it runs and how fast.
typedef _Leg = ({double at, double since, int way, double speed});

/// Plays a toggle's changes and, between them, the hover motion of the state it shows.
class TogglePlayback extends MotionDriver {
  /// The playback of [look], at rest.
  TogglePlayback(this.look, {required bool selected}) : _on = selected;

  /// The look. It may be set anew for another stroke width or variant of the same icon.
  ToggleLook look;
  bool _on, _from = false, _active = false;
  double _born = 0;
  double? _cut;
  _Leg? _leg;
  late LinePlayback _hover = LinePlayback(_motion);

  /// Whether it is on.
  bool get selected => _on;
  LineMotion get _motion => look.motions[_on ? 1 : 0];

  @override
  double get hold => _motion.length;

  @override
  bool get loops => _motion.loops;

  /// Where a leg stands after [ms], and when it ended if it has. Taken back, a change slows down,
  /// turns round and hurries past the part where little moves.
  static ({double at, double speed, double? ended}) _run(_Leg leg, double length, double ms) {
    if (leg.way > 0 && leg.speed == 1) {
      return leg.at + ms >= length ? (at: length, speed: 1, ended: length - leg.at) : (at: leg.at + ms, speed: 1, ended: null);
    }
    var at = leg.at, speed = leg.speed, t = 0.0;
    while (t < ms) {
      final dt = math.min(4.0, ms - t), goal = leg.way > 0 ? 1.0 : -math.min(2.2, math.max(1.0, at / 300));
      speed = goal + (speed - goal) * math.exp(-dt / 30);
      at = math.min(at + speed * dt, length);
      t += dt;
      if (leg.way > 0 ? at >= length : at <= 0) return (at: at, speed: speed, ended: t);
    }
    return (at: math.max(0, at), speed: speed, ended: null);
  }

  /// Ends a change that has run its course by [now].
  void _finish(double now) {
    final leg = _leg;
    if (leg == null) return;
    final film = look.film(from: _from), ended = _run(leg, film.length, math.max(0, now - leg.since)).ended;
    if (ended == null) return;
    _leg = null;
    _hover = LinePlayback(_motion);
    if (leg.way > 0 && film.own) _hover.playOnce(leg.since + ended);
  }

  /// What shows at [now].
  ToggleStage stage(double now) {
    _finish(now);
    if (_leg case final leg?) {
      final at = _run(leg, look.film(from: _from).length, math.max(0, now - leg.since)).at, cut = _cut;
      return (state: _from, at: at, age: now - _born, hover: cut == null ? null : cut + now - _born);
    }
    _hover.motion = _motion;
    return (state: _on, at: null, age: 0, hover: _hover.time(now));
  }

  @override
  bool moving(double now) {
    final s = stage(now);
    return s.at != null || s.hover != null;
  }

  @override
  void setActive(bool active, double now, {bool instant = false}) {
    _finish(now);
    // A rebuild says it again, which is no new arrival of the pointer.
    if (active == _active) return;
    _active = active;
    // A change under way finishes before the icon answers the pointer again.
    if (_leg == null) _hover.setActive(active, now, instant: instant);
  }

  /// Turns to a state at [now]. Asked for again before it looks finished, a change goes back the way
  /// it came. [instant] goes straight to the state.
  void select(bool on, double now, {bool instant = false}) {
    _finish(now);
    if (on == _on) return;
    final leg = _leg, left = leg == null ? _hover.time(now) : null;
    if (leg != null && !instant) {
      final film = look.film(from: _from), run = _run(leg, film.length, math.max(0, now - leg.since));
      if (leg.way < 0 || run.at < film.calm) {
        _leg = (at: run.at, since: now, way: -leg.way, speed: run.speed);
        _on = on;
        return;
      }
    }
    _from = _on;
    _on = on;
    _hover = LinePlayback(_motion);
    _leg = instant ? null : (at: 0, since: now, way: 1, speed: 1);
    _born = now;
    _cut = left;
  }
}

/// How long what is left of a hover motion takes to die away under a change, in ms.
const double _fade = 200;
const Rect _box = Rect.fromLTRB(-6, -6, 30, 30);

/// Draws [look] on the 24-unit grid at a moment.
void paintToggle(Canvas canvas, ToggleLook look, ToggleStage stage, LineInks inks) {
  final i = stage.state ? 1 : 0, motion = look.motions[i], at = stage.at, hover = stage.hover;
  if (at == null) {
    canvas.save();
    if (stage.state && look.toggle.turn != 0) {
      canvas
        ..translate(12, 12)
        ..rotate(look.toggle.turn * math.pi / 180)
        ..translate(-12, -12);
    }
    paintLine(canvas, look.scenes[i], motion.poses(hover), inks);
    canvas.restore();
    return;
  }
  final left = hover == null || stage.age >= _fade ? 0.0 : 1 - inOut(stage.age / _fade);
  final poses = left > 0 ? motion.poses(hover).map((k, q) => MapEntry(k, q.faded(left))) : const <String, LinePose>{};
  for (final view in look.film(from: stage.state).views) {
    _paintView(canvas, look, view, view.flies ? stage.age : at, inks, view.flies ? const {} : poses);
  }
  if (left == 0) return;
  // What shows on hover only goes as the rest of that motion does.
  final ghosts = look.scenes[i].ghosts;
  if (ghosts.items.isEmpty) return;
  canvas.saveLayer(_box, Paint()..color = Color.fromRGBO(0, 0, 0, left));
  paintLine(canvas, ghosts, motion.poses(hover), inks);
  canvas.restore();
}

void _paintView(Canvas canvas, ToggleLook look, FilmView view, double ms, LineInks inks, Map<String, LinePose> poses) {
  final toggle = look.toggle, all = poses['all'], alpha = clamp01(toggle.value(view.a, ms)) * clamp01(all?.a ?? 1);
  if (alpha == 0) return;
  canvas.save();
  _transform(canvas, toggle, view.m, ms);
  if (view.c case final c?) canvas.clipPath(toggle._path(c, ms));
  if (all != null) canvas.transform(all.matrix);
  if (alpha < 1) canvas.saveLayer(_box, Paint()..color = Color.fromRGBO(0, 0, 0, alpha));
  void item(FilmItem i, BlendMode blend) => _paintItem(canvas, look, i, ms, inks, poses[i.key], blend);
  for (final i in view.items) {
    if (i.masks.isEmpty) {
      item(i, BlendMode.srcOver);
      continue;
    }
    canvas.saveLayer(_box, Paint());
    item(i, BlendMode.srcOver);
    for (final mask in i.masks) {
      if (mask.every(_hides)) {
        for (final hole in mask) {
          item(hole, BlendMode.dstOut);
        }
      } else {
        canvas
          ..saveLayer(_box, Paint()..blendMode = BlendMode.dstIn)
          ..drawRect(_box, Paint());
        for (final hole in mask) {
          item(hole, _hides(hole) ? BlendMode.dstOut : BlendMode.srcOver);
        }
        canvas.restore();
      }
    }
    canvas.restore();
  }
  if (alpha < 1) canvas.restore();
  canvas.restore();
}

bool _hides(FilmItem i) => (i.fill ?? i.stroke) == 'k';

void _transform(Canvas canvas, LineToggle toggle, int? track, double ms) {
  if (track == null) return;
  final m = toggle.read(track, ms, const [1, 0, 0, 1, 0, 0]);
  canvas.transform(Float64List.fromList([m[0], m[1], 0, 0, m[2], m[3], 0, 0, 0, 0, 1, 0, m[4], m[5], 0, 1]));
}

void _paintItem(Canvas canvas, ToggleLook look, FilmItem item, double ms, LineInks inks, LinePose? pose, BlendMode blend) {
  final toggle = look.toggle, opacity = clamp01(toggle.value(item.a, ms) * (pose?.a ?? 1));
  if (opacity == 0) return;
  final drawn = math.min(toggle.value(item.w, ms), pose?.w ?? 1), width = item.width;
  final line = item.stroke != null && width != null && drawn >= 0.01
      ? round3((width[0] * look.stroke + width[1]) * toggle.value(item.x, ms))
      : 0.0;
  final filled = item.fill != null, strokes = line > 0;
  if (!filled && !strokes) return;
  var path = toggle._path(item.d, ms);
  if (pose?.bend case final bend?) path = path.transform(bend);
  // Fill and stroke fade as one.
  final together = opacity < 1 && filled && strokes;
  canvas.save();
  if (pose != null) canvas.transform(pose.matrix);
  _transform(canvas, toggle, item.m, ms);
  if (together) {
    canvas.saveLayer(
      null,
      Paint()
        ..blendMode = blend
        ..color = Color.fromRGBO(0, 0, 0, opacity),
    );
  }
  Paint paint(Object ink) {
    final color = _color(toggle, ink, ms, inks);
    return Paint()
      ..color = together ? color : color.withValues(alpha: color.a * opacity)
      ..blendMode = together ? BlendMode.srcOver : blend;
  }

  if (item.fill case final ink?) canvas.drawPath(item.evenOdd ? (Path.from(path)..fillType = PathFillType.evenOdd) : path, paint(ink));
  if (strokes) {
    final length = drawn < 1 ? pathLength(path) : 0.0;
    canvas.drawPath(
      drawn < 1 ? dashPath(path, [drawn * length, 2 * length], 0) : path,
      paint(item.stroke!)
        ..style = PaintingStyle.stroke
        ..strokeWidth = line
        ..strokeCap = item.butt ? StrokeCap.butt : StrokeCap.round
        ..strokeJoin = item.miter ? StrokeJoin.miter : StrokeJoin.round,
    );
  }
  if (together) canvas.restore();
  canvas.restore();
}

Color _color(LineToggle toggle, Object ink, double ms, LineInks inks) => switch (ink) {
  'd' => inks.dark,
  'l' => inks.light,
  'a' => inks.area,
  'k' || 'w' => const Color(0xFF000000),
  'bd' => inks.badge ?? inks.dark,
  'bl' => inks.badge ?? inks.light,
  'ba' => inks.badge ?? inks.area,
  [final Object from, final Object to, final int track] => Color.lerp(
    _color(toggle, from, ms, inks),
    _color(toggle, to, ms, inks),
    clamp01(toggle.value(track, ms)),
  )!,
  _ => inks.dark,
};
