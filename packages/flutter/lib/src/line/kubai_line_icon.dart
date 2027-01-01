import 'dart:async';

import 'package:flutter/widgets.dart';

import '../icon_widget.dart';
import '../motion_driver.dart';
import 'line_data.dart';
import 'line_film.dart';
import 'line_motion.dart';
import 'line_playback.dart';
import 'line_renderer.dart';
import 'line_scene.dart';

/// A line icon, drawn at any stroke width, that plays its motion when the pointer arrives or it is
/// tapped.
///
/// ```dart
/// const KubaiLineIcon(KubaiLineIcons.bell)
/// const KubaiLineIcon(KubaiLineIcons.bell, strokeWidth: 1.5, variant: KubaiLineVariant.lineDuo)
/// KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)
/// KubaiLineIcon(KubaiLineToggles.mic, selected: listening)
/// ```
///
/// A motion plays once and comes back to rest. A few repeat, such as the bars of `wifi`, for as
/// long as the pointer stays or [active] is true.
///
/// An icon of [KubaiLineToggles] has two states and turns from one into the other when [selected]
/// changes, or when it is tapped.
class KubaiLineIcon extends KubaiIconWidget {
  /// The line icon [icon], one of [KubaiLineIcons] or [KubaiLineToggles].
  const KubaiLineIcon(
    this.icon, {
    this.strokeWidth = 2,
    this.variant = KubaiLineVariant.outline,
    this.background,
    this.selected,
    this.onSelectedChanged,
    super.size,
    super.color,
    super.badgeColor,
    super.semanticBadge,
    super.active,
    super.trigger,
    super.progress,
    super.interactive,
    super.semanticLabel,
    super.key,
  }) : assert(strokeWidth > 0, 'strokeWidth is more than 0');

  /// The icon to draw.
  final KubaiLineIconData icon;

  /// The width of its lines on a 24-unit grid.
  final double strokeWidth;

  /// How it is drawn.
  final KubaiLineVariant variant;

  /// What the light tones of [KubaiLineVariant.lineDuo] and [KubaiLineVariant.solidTint] are mixed
  /// with. Defaults to white, or to black where the [IconTheme] is close to white, as in a dark
  /// theme.
  final Color? background;

  /// Whether an icon with two states is on. Leave it out and the icon keeps track by itself: a tap
  /// turns it over, and one that reports something done, such as `copy`, then goes back. Other icons
  /// ignore it.
  final bool? selected;

  /// Called with the new state when a tap turns an icon with two states over.
  final ValueChanged<bool>? onSelectedChanged;

  @override
  String get name => icon.name;

  @override
  State<KubaiLineIcon> createState() => _KubaiLineIconState();
}

class _KubaiLineIconState extends KubaiIconState<KubaiLineIcon> {
  late bool _selected = widget.selected ?? false;
  late _Drawing _drawing = _draw();
  Timer? _back;

  _Drawing _draw() => switch (widget.icon) {
    final KubaiLineToggleData icon => _ToggleDrawing(TogglePlayback(_look(icon), selected: _selected)),
    final icon => _IconDrawing(lineIcon(icon), widget.strokeWidth, widget.variant),
  };
  ToggleLook _look(KubaiLineToggleData icon) => ToggleLook(lineToggle(icon), widget.variant, widget.strokeWidth);

  @override
  MotionDriver get motion => _drawing.motion;

  @override
  bool get wantsTaps => widget.icon is KubaiLineToggleData && widget.interactive && widget.progress == null;

  @override
  bool tapped() {
    final drawing = _drawing;
    if (!wantsTaps || drawing is! _ToggleDrawing) return false;
    final toggle = drawing.playback.look.toggle, next = toggle.staysOn || !_selected;
    // The entry of the current page stays chosen.
    if (next == _selected && toggle.back == null) return true;
    _back?.cancel();
    if (widget.selected == null) {
      _select(next);
      if (toggle.back case final ms?) {
        _back = Timer(Duration(milliseconds: ms), () {
          if (widget.selected != null || !_selected) return;
          _select(false);
          widget.onSelectedChanged?.call(false);
        });
      }
    }
    widget.onSelectedChanged?.call(next);
    return true;
  }

  void _select(bool on) {
    _selected = on;
    if (_drawing case _ToggleDrawing(:final playback)) playback.select(on, now, instant: reduced);
    if (reduced) setState(() {});
    run();
  }

  @override
  void didUpdateWidget(KubaiLineIcon old) {
    if (old.icon.name != widget.icon.name) {
      _back?.cancel();
      _selected = widget.selected ?? false;
      _drawing = _draw();
      restart();
    } else {
      if (old.strokeWidth != widget.strokeWidth || old.variant != widget.variant) {
        switch (_drawing) {
          case final _IconDrawing drawing:
            drawing.redraw(widget.strokeWidth, widget.variant);
          case final _ToggleDrawing drawing:
            drawing.playback.look = _look(widget.icon as KubaiLineToggleData);
        }
      }
      if (widget.selected case final on? when on != _selected) _select(on);
    }
    super.didUpdateWidget(old);
  }

  @override
  void dispose() {
    _back?.cancel();
    super.dispose();
  }

  @override
  IconArt art(BuildContext context, Color color) {
    final ambient = IconTheme.of(context).color;
    final background = widget.background ?? (ambient != null && nearWhite(ambient) ? const Color(0xFF000000) : const Color(0xFFFFFFFF));
    return _drawing.art((
      dark: color,
      light: mixColor(color, background, 0.42),
      area: mixColor(color, background, 0.2),
      badge: widget.badgeColor ?? (widget.semanticBadge ? toneColor(_drawing.tone) : null),
    ));
  }
}

/// What the widget draws: a line icon, or one with two states.
sealed class _Drawing {
  MotionDriver get motion;
  String? get tone;
  IconArt art(LineInks inks);
}

class _IconDrawing extends _Drawing {
  _IconDrawing(this.icon, double stroke, KubaiLineVariant variant) : scene = LineScene.of(icon, stroke, variant);

  final LineIcon icon;
  LineScene scene;
  @override
  late final LinePlayback motion = LinePlayback(LineMotion(icon, scene));
  @override
  String? get tone => icon.tone;

  void redraw(double stroke, KubaiLineVariant variant) {
    scene = LineScene.of(icon, stroke, variant);
    motion.motion = LineMotion(icon, scene);
  }

  @override
  IconArt art(LineInks inks) => _LineArt(scene, motion, inks);
}

class _ToggleDrawing extends _Drawing {
  _ToggleDrawing(this.playback);

  final TogglePlayback playback;
  @override
  MotionDriver get motion => playback;
  @override
  String? get tone => null;
  @override
  IconArt art(LineInks inks) => _ToggleArt(playback, playback.look, playback.selected, inks);
}

class _LineArt extends IconArt {
  _LineArt(this.scene, this.playback, this.inks);

  final LineScene scene;
  final LinePlayback playback;
  final LineInks inks;

  @override
  Rect get box => const Rect.fromLTWH(0, 0, 24, 24);

  @override
  void paint(Canvas canvas, double now, double? progress) {
    final motion = playback.motion;
    final t = progress == null
        ? playback.time(now)
        : progress > 0
        ? progress * motion.length
        : null;
    paintLine(canvas, scene, motion.poses(t), inks);
  }

  @override
  bool sameAs(_LineArt other) => other.scene == scene && other.playback == playback && other.inks == inks;
}

class _ToggleArt extends IconArt {
  _ToggleArt(this.playback, this.look, this.selected, this.inks);

  final TogglePlayback playback;
  final ToggleLook look;
  final bool selected;
  final LineInks inks;

  @override
  Rect get box => const Rect.fromLTWH(0, 0, 24, 24);

  @override
  void paint(Canvas canvas, double now, double? progress) => paintToggle(
    canvas,
    look,
    progress == null
        ? playback.stage(now)
        : (state: selected, at: null, age: 0, hover: progress > 0 ? progress * look.motions[selected ? 1 : 0].length : null),
    inks,
  );

  @override
  bool sameAs(_ToggleArt other) => other.playback == playback && other.look == look && other.selected == selected && other.inks == inks;
}
