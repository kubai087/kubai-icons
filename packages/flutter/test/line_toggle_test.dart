// The line icons with two states. What their changes draw is compared with the web's, recorded by
//   node tools/line-film-reference.mjs
// into the folder KUBAI_MOTION_REFERENCE names; without it that test is skipped.
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui';

import 'package:flutter/widgets.dart' hide Image;
import 'package:flutter_test/flutter_test.dart';
import 'package:kubai_icons/line.dart';
import 'package:kubai_icons/src/line/line_film.dart';
import 'package:kubai_icons/src/line/line_renderer.dart';

final String? _folder = Platform.environment['KUBAI_MOTION_REFERENCE'];

/// Toggles of every kind, and the ones whose states differ the most.
const _some = [
  KubaiLineToggles.mic,
  KubaiLineToggles.bookmark,
  KubaiLineToggles.bell,
  KubaiLineToggles.eye,
  KubaiLineToggles.cctv,
  KubaiLineToggles.folder,
  KubaiLineToggles.door,
  KubaiLineToggles.book,
  KubaiLineToggles.copy,
  KubaiLineToggles.homeTab,
  KubaiLineToggles.orientation,
  KubaiLineToggles.star,
];

ToggleLook _look(KubaiLineToggleData icon, [KubaiLineVariant variant = KubaiLineVariant.outline, double stroke = 2]) =>
    ToggleLook(lineToggle(icon), variant, stroke);

List<double> _numbers(LineToggle toggle, LineFilm film, double ms) {
  final n = <double>[];
  void item(FilmItem i, double t) {
    final shape = toggle.outline(i.d, t).$2;
    n
      ..addAll(toggle.read(i.m, t, const [1, 0, 0, 1, 0, 0]))
      ..addAll([toggle.value(i.a, t), toggle.value(i.w, t), toggle.value(i.x, t), shape.length.toDouble()])
      ..add([for (final (k, v) in shape.indexed) v * (k % 7 + 1)].fold(0, (a, b) => a + b));
    for (final hole in i.masks.expand((m) => m)) {
      item(hole, t);
    }
  }

  for (final view in film.views) {
    final t = view.flies ? ms + 20 : ms;
    n
      ..add(view.state.toDouble())
      ..addAll(toggle.read(view.m, t, const [1, 0, 0, 1, 0, 0]))
      ..add(toggle.value(view.a, t));
    for (final i in view.items) {
      item(i, t);
    }
  }
  return n;
}

const LineInks _inks = (dark: Color(0xFF000000), light: Color(0xFF8FA3B8), area: Color(0xFFD0D7DE), badge: null);

Future<Uint8List> _pixels(ToggleLook look, ToggleStage stage) async {
  final recorder = PictureRecorder();
  final canvas = Canvas(recorder)..scale(2);
  paintToggle(canvas, look, stage, _inks);
  final image = await recorder.endRecording().toImage(48, 48);
  return (await image.toByteData())!.buffer.asUint8List();
}

void main() {
  test('changes are drawn as on the web', skip: _folder == null ? 'KUBAI_MOTION_REFERENCE is not set' : null, () {
    final reference = jsonDecode(File('$_folder/line-toggle-reference.json').readAsStringSync()) as Map<String, Object?>;
    final names = RegExp(r"KubaiLineToggleData\._\('([^']+)-toggle'").allMatches(File('lib/src/line/toggles.g.dart').readAsStringSync());
    expect(reference.keys.toSet(), {for (final m in names) m[1]});
    for (final icon in _some) {
      final toggle = lineToggle(icon), name = icon.name.replaceFirst(RegExp(r'-toggle$'), '');
      for (final row in (reference[name]! as List<Object?>).cast<List<Object?>>()) {
        final r = [for (final v in row) (v! as num).toDouble()];
        final film = toggle.film(KubaiLineVariant.values[r[0].toInt()], const [1.5, 2.0, 2.5][r[1].toInt()], from: r[2] == 1);
        final got = _numbers(toggle, film, r[3]);
        expect(got, hasLength(r.length - 4), reason: '$name ${r.take(4)}');
        for (final (i, v) in got.indexed) {
          expect(v, closeTo(r[i + 4], 0.001), reason: '$name ${r.take(4)}');
        }
      }
    }
  });

  test('a change begins and ends as the states look', () async {
    for (final icon in _some) {
      for (final variant in KubaiLineVariant.values) {
        final look = _look(icon, variant);
        for (final from in [false, true]) {
          final length = look.film(from: from).length;
          for (final (at, state) in [(0.0, from), (length - 0.1, !from)]) {
            final a = await _pixels(look, (state: from, at: at, age: 5000, hover: null));
            final b = await _pixels(look, (state: state, at: null, age: 0, hover: null));
            var off = 0;
            for (var i = 3; i < a.length; i += 4) {
              if ((a[i] - b[i]).abs() > 90) off++;
            }
            expect(off, lessThan(14), reason: '${icon.name} ${variant.name} from $from at $at');
          }
        }
      }
    }
  });

  test('a second turn goes back without a jump', () {
    for (final icon in _some) {
      final p = TogglePlayback(_look(icon), selected: false)
        ..select(true, 0)
        ..select(false, 120);
      var last = 120.0, now = 120.0;
      for (; now < 2000; now += 8) {
        final s = p.stage(now);
        if (s.at == null) break;
        expect(s.state, isFalse);
        expect((s.at! - last).abs(), lessThan(8 * 2.3), reason: icon.name);
        last = s.at!;
      }
      expect(now, lessThan(500), reason: icon.name);
      expect(p.stage(now), (state: false, at: null, age: 0.0, hover: null));
    }
  });

  test('a hover motion cut short goes on under the change', () {
    final p = TogglePlayback(_look(KubaiLineToggles.bell), selected: true)..setActive(true, 0);
    expect(p.stage(150).hover, 150);
    p.select(false, 150);
    expect(p.stage(190), (state: true, at: 40.0, age: 40.0, hover: 190.0));
    p
      ..setActive(false, 200)
      ..setActive(true, 210);
    expect(p.stage(2000), (state: false, at: null, age: 0.0, hover: null));
  });

  Widget on(Widget child, {bool still = false}) => Directionality(
    textDirection: TextDirection.ltr,
    child: MediaQuery(
      data: MediaQueryData(disableAnimations: still),
      child: Center(child: child),
    ),
  );

  testWidgets('a tap turns it over, and it says so', (tester) async {
    final said = <bool>[];
    await tester.pumpWidget(on(KubaiLineIcon(KubaiLineToggles.mic, onSelectedChanged: said.add)));
    for (var i = 0; i < 2; i++) {
      await tester.tap(find.byType(KubaiLineIcon));
      await tester.pumpAndSettle();
    }
    expect(said, [true, false]);
  });

  testWidgets('what is done is taken back by itself, and can be done again', (tester) async {
    final said = <bool>[];
    await tester.pumpWidget(on(KubaiLineIcon(KubaiLineToggles.copy, onSelectedChanged: said.add)));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.pump(const Duration(milliseconds: 1000));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.pump(const Duration(milliseconds: 1000));
    expect(said, [true, true]);
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pumpAndSettle();
    expect(said, [true, true, false]);
  });

  testWidgets('the entry of the current page stays chosen', (tester) async {
    final said = <bool>[];
    await tester.pumpWidget(on(KubaiLineIcon(KubaiLineToggles.homeTab, onSelectedChanged: said.add)));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.pumpAndSettle();
    expect(said, [true]);
  });

  testWidgets('told its state, it changes only with it', (tester) async {
    final said = <bool>[];
    Widget icon({required bool selected}) => on(KubaiLineIcon(KubaiLineToggles.mic, selected: selected, onSelectedChanged: said.add));
    await tester.pumpWidget(icon(selected: false));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.pump();
    expect(said, [true]);
    expect(tester.hasRunningAnimations, isFalse);
    await tester.pumpWidget(icon(selected: true));
    await tester.pump();
    expect(tester.hasRunningAnimations, isTrue);
    await tester.pumpAndSettle();
  });

  testWidgets('a rebuild under a resting mouse plays nothing', (tester) async {
    final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    Widget icon({double size = 24}) => on(KubaiLineIcon(KubaiLineToggles.mic, size: size));
    await tester.pumpWidget(icon());
    await mouse.moveTo(tester.getCenter(find.byType(KubaiLineIcon)));
    await tester.pumpAndSettle();
    await mouse.down(tester.getCenter(find.byType(KubaiLineIcon)));
    await mouse.up();
    await tester.pumpAndSettle();
    await tester.pumpWidget(icon(size: 25));
    await tester.pump();
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('with less motion asked for it turns at once', (tester) async {
    await tester.pumpWidget(on(const KubaiLineIcon(KubaiLineToggles.mic), still: true));
    await tester.tap(find.byType(KubaiLineIcon));
    await tester.pump();
    expect(tester.hasRunningAnimations, isFalse);
  });
}
