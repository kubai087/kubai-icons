import SwiftUI

// A line icon with two states, and the change from one to the other. The change is recorded from
// the web's state engine (packages/core/src/line-state.js) by tools/line-film.mjs, which also
// describes the format: tracks of values over time that the views here read at any moment.

/// An icon with two states: the line icons it shows at rest and the films of its changes.
struct LineToggle: Decodable, Sendable {
    let name: String
    let kind: String
    /// The line icons of the off and the on state.
    let icons: [String]
    /// How each state is drawn where that is not the variant asked for.
    let drawn: [String]
    /// Degrees the on state is turned by.
    let turn: Double
    /// The hover motion of each state, where it is not the icon's own.
    let hover: [[[String: JSONValue]]?]
    /// Milliseconds after which a tap is taken back.
    let back: Double?
    let tracks: [[Double]]
    let shapes: [[FilmStretch]]
    /// By variant, geometry (1.5, 2, 2.5) and the state the change starts from.
    let films: [[[LineFilm]]]

    enum CodingKeys: String, CodingKey { case name, kind, off, on, v, turn, hover, back, t, d, f }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        name = try c.decode(String.self, forKey: .name)
        kind = try c.decode(String.self, forKey: .kind)
        icons = [try c.decode(String.self, forKey: .off), try c.decode(String.self, forKey: .on)]
        drawn = try c.decodeIfPresent([String].self, forKey: .v) ?? ["", ""]
        turn = try c.decodeIfPresent(Double.self, forKey: .turn) ?? 0
        hover = try c.decodeIfPresent([[[String: JSONValue]]?].self, forKey: .hover) ?? [nil, nil]
        back = try c.decodeIfPresent(Double.self, forKey: .back)
        tracks = try c.decode([[Double]].self, forKey: .t)
        shapes = try c.decode([[FilmStretch]].self, forKey: .d)
        films = try c.decode([[[LineFilm]]].self, forKey: .f)
    }

    /// A tap on an entry of the current page leaves it chosen, and something done is done again.
    var staysOn: Bool { kind == "select" || back != nil }

    /// The film of the change from `from` whose geometry is nearest stroke `s`, a tie going to the regular one.
    func film(_ variant: KubaiLineVariant, stroke s: Double, from: Bool) -> LineFilm {
        let widths = [1.5, 2, 2.5]
        var best = 1
        for g in [0, 2] where abs(widths[g] - s) < abs(widths[best] - s) { best = g }
        return films[KubaiLineVariant.allCases.firstIndex(of: variant)!][best][from ? 1 : 0]
    }

    func variant(_ asked: KubaiLineVariant, on: Bool) -> KubaiLineVariant {
        switch drawn[on ? 1 : 0] {
        case "line": return asked == .fill ? .outline : asked
        case "fill": return .fill
        default: return asked
        }
    }

    /// The value of a track at `ms`; nil stands for 1.
    func value(_ track: Int?, _ ms: Double) -> Double {
        guard let track else { return 1 }
        var out = 1.0
        read(track, ms, size: 1) { _, v in out = v }
        return out
    }
    func matrix(_ track: Int?, _ ms: Double) -> CGAffineTransform {
        guard let track else { return .identity }
        var m = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
        read(track, ms, size: 6) { k, v in
            switch k {
            case 0: m.0 = v
            case 1: m.1 = v
            case 2: m.2 = v
            case 3: m.3 = v
            case 4: m.4 = v
            default: m.5 = v
            }
        }
        return CGAffineTransform(a: m.0, b: m.1, c: m.2, d: m.3, tx: m.4, ty: m.5)
    }
    private func read(_ track: Int, _ ms: Double, size: Int, _ put: (Int, Double) -> Void) {
        let t = tracks[track], step = size + 1, n = t.count / step
        var i = 0
        while i < n - 1 && t[(i + 1) * step] <= ms { i += 1 }
        let a = i * step, b = a + step
        let u = i == n - 1 || ms <= t[a] ? 0 : (ms - t[a]) / (t[b] - t[a])
        for k in 1...size { put(k - 1, u == 0 ? t[a + k] : t[a + k] + (t[b + k] - t[a + k]) * u) }
    }

    /// The commands and numbers of a shape at `ms`.
    func outline(_ shape: Int, _ ms: Double) -> (commands: [UInt8], numbers: [Double]) {
        let all = shapes[shape]
        var i = 0
        while i < all.count - 1 && all[i + 1].at <= ms { i += 1 }
        let s = all[i]
        guard let to = s.to else { return (s.commands, s.from) }
        let u = value(s.track, ms)
        return (s.commands, zip(s.from, to).map { $0 + ($1 - $0) * u })
    }
    func path(_ shape: Int, _ ms: Double) -> Path {
        let (commands, n) = outline(shape, ms)
        var p = Path(), k = 0
        func point(_ i: Int) -> CGPoint { CGPoint(x: n[k + 2 * i], y: n[k + 2 * i + 1]) }
        for c in commands {
            switch c {
            case UInt8(ascii: "M"): p.move(to: point(0)); k += 2
            case UInt8(ascii: "L"): p.addLine(to: point(0)); k += 2
            case UInt8(ascii: "C"): p.addCurve(to: point(2), control1: point(0), control2: point(1)); k += 6
            default: p.closeSubpath()
            }
        }
        return p
    }
}

/// A stretch of time in which a shape keeps its commands and moves straight from one outline to another.
struct FilmStretch: Decodable, Sendable {
    let at: Double
    let commands: [UInt8]
    let from: [Double]
    let to: [Double]?
    let track: Int?
    init(from decoder: Decoder) throws {
        var c = try decoder.unkeyedContainer()
        at = try c.decode(Double.self)
        commands = Array(try c.decode(String.self).utf8)
        from = try c.decode([Double].self)
        to = c.isAtEnd ? nil : try c.decode([Double].self)
        track = c.isAtEnd ? nil : try c.decode(Int.self)
    }
}

/// One change: how long it runs, when it looks finished, and what it draws, back to front.
struct LineFilm: Decodable, Sendable {
    let length: Double
    let calm: Double
    /// The new state plays its hover motion afterwards.
    let own: Bool
    let views: [FilmView]
    enum CodingKeys: String, CodingKey { case l, c, o, v }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        length = try c.decode(Double.self, forKey: .l)
        calm = try c.decode(Double.self, forKey: .c)
        own = try c.decodeIfPresent(Int.self, forKey: .o) == 1
        views = try c.decode([FilmView].self, forKey: .v)
    }
}

/// One of the two states during a change, or (2) lines that fly off and never run backwards.
struct FilmView: Decodable, Sendable {
    let s: Int
    let m: Int?
    let a: Int?
    let c: Int?
    let i: [FilmItem]
}

/// A path of a layer: places in the toggle's tracks and shapes, and its paint.
struct FilmItem: Decodable, Sendable {
    let k: String
    let d: Int
    let m: Int?
    let a: Int?
    let w: Int?
    let x: Int?
    let f: FilmInk?
    let s: FilmInk?
    /// The stroke width is b[0] · stroke + b[1].
    let b: [Double]?
    let e: Int?
    let u: Int?
    let j: Int?
    let q: [[FilmItem]]?
}

/// A paint, or one turning into another.
struct FilmInk: Decodable, Sendable {
    let from: LineInk
    let to: LineInk?
    let track: Int?
    private static func ink(_ s: String) -> LineInk {
        switch s {
        case "l": return .light
        case "a": return .area
        case "k": return .black
        case "w": return .white
        case "bd": return .badge(.dark)
        case "bl": return .badge(.light)
        case "ba": return .badge(.area)
        default: return .dark
        }
    }
    init(from decoder: Decoder) throws {
        if let s = try? decoder.singleValueContainer().decode(String.self) { from = Self.ink(s); to = nil; track = nil; return }
        var c = try decoder.unkeyedContainer()
        from = Self.ink(try c.decode(String.self))
        to = Self.ink(try c.decode(String.self))
        track = try c.decode(Int.self)
    }
}

enum LineToggles {
    private static let lock = NSLock()
    nonisolated(unsafe) private static var read: [String: LineToggle] = [:]

    /// The toggle of a name ("mic-toggle"), read from its own file the first time.
    static func toggle(_ name: KubaiLineToggleName) -> LineToggle? {
        let file = String(name.rawValue.dropLast("-toggle".count))
        lock.lock(); defer { lock.unlock() }
        if let t = read[file] { return t }
        guard let t = PackedResource.decode(file, in: "toggles", as: LineToggle.self) else { return nil }
        read[file] = t
        return t
    }
}

/// A toggle in one variant at one stroke width: both states at rest with their hover motions.
struct ToggleLook {
    let toggle: LineToggle
    let variant: KubaiLineVariant
    let stroke: Double
    let scenes: [LineScene]
    let motions: [LineMotion]

    init?(_ toggle: LineToggle, variant: KubaiLineVariant, stroke: Double) {
        let icons = toggle.icons.compactMap(LineCatalog.icon)
        guard icons.count == 2 else { return nil }
        self.toggle = toggle; self.variant = variant; self.stroke = stroke
        let scenes = icons.enumerated().map { i, icon in icon.scene(stroke: stroke, variant: toggle.variant(variant, on: i == 1)) }
        self.scenes = scenes
        motions = icons.enumerated().map { i, icon in LineMotion(toggle.hover[i] ?? icon.fx, scene: scenes[i]) }
    }
    func film(from: Bool) -> LineFilm { toggle.film(variant, stroke: stroke, from: from) }
}

/// What a toggle shows when: a pure function of time between the events it is told of.
struct TogglePlayback: Equatable {
    enum Stage: Equatable {
        /// A state, `hover` ms into its hover motion.
        case state(Bool, hover: Double?)
        /// A change from a state, `at` ms in and `age` ms after it began, over a hover motion it cut short.
        case change(from: Bool, at: Double, age: Double, hover: Double?)
    }
    private struct Change: Equatable {
        let from: Bool
        let born: Double
        /// How far into the hover motion of the old state it began.
        let hover: Double?
        // The leg under way: where and when it started, which way it runs and how fast.
        var at = 0.0, since: Double, way = 1.0, speed = 1.0
    }
    private(set) var on: Bool
    private var hover = LinePlayback()
    private var change: Change?

    init(on: Bool) { self.on = on }

    /// Where a leg stands after `ms`, and when it ended if it has. Taken back, a change slows down, turns
    /// round and hurries past the part where little moves.
    private static func run(_ c: Change, length: Double, for ms: Double) -> (at: Double, speed: Double, ended: Double?) {
        if c.way > 0 && c.speed == 1 {
            return c.at + ms >= length ? (length, 1, length - c.at) : (c.at + ms, 1, nil)
        }
        var at = c.at, speed = c.speed, t = 0.0
        while t < ms {
            let dt = min(4, ms - t), goal = c.way > 0 ? 1 : -min(2.2, max(1, at / 300))
            speed = goal + (speed - goal) * exp(-dt / 30)
            at = min(at + speed * dt, length)
            t += dt
            if c.way > 0 ? at >= length : at <= 0 { return (at, speed, t) }
        }
        return (max(0, at), speed, nil)
    }

    func stage(_ look: ToggleLook, at now: Double) -> Stage {
        var p = self
        p.finish(look, at: now)
        guard let c = p.change else { return .state(p.on, hover: p.hover.time(look.motions[p.on ? 1 : 0], at: now)) }
        let leg = Self.run(c, length: look.film(from: c.from).length, for: max(0, now - c.since))
        return .change(from: c.from, at: leg.at, age: now - c.born, hover: c.hover.map { $0 + now - c.born })
    }
    func isRunning(_ look: ToggleLook, at now: Double) -> Bool {
        if case .state(_, hover: nil) = stage(look, at: now) { return false }
        return true
    }

    /// Ends a change that has run its course by `now`.
    private mutating func finish(_ look: ToggleLook, at now: Double) {
        guard let c = change else { return }
        let film = look.film(from: c.from)
        guard let ended = Self.run(c, length: film.length, for: max(0, now - c.since)).ended else { return }
        change = nil
        if c.way > 0 && film.own { hover.play(look.motions[on ? 1 : 0], at: c.since + ended, reduceMotion: false) }
    }

    /// The pointer arrives or leaves. A change under way finishes before the icon answers it again.
    mutating func hover(_ over: Bool, _ look: ToggleLook, at now: Double, reduceMotion: Bool) {
        finish(look, at: now)
        if over && change != nil { return }
        hover.hover(over, motion: look.motions[on ? 1 : 0], at: now, reduceMotion: reduceMotion)
    }

    /// Turns to a state. Asked for again before it looks finished, a change goes back the way it came.
    mutating func turn(_ next: Bool, _ look: ToggleLook, at now: Double, reduceMotion: Bool) {
        finish(look, at: now)
        guard next != on else { return }
        defer { on = next }
        if reduceMotion { change = nil; hover = LinePlayback(); return }
        if var c = change {
            let film = look.film(from: c.from), leg = Self.run(c, length: film.length, for: max(0, now - c.since))
            if c.way < 0 || leg.at < film.calm {
                c.at = leg.at; c.speed = leg.speed; c.since = now; c.way = -c.way
                change = c
                return
            }
        }
        let cut = change == nil ? hover.time(look.motions[on ? 1 : 0], at: now) : nil
        hover = LinePlayback()
        change = Change(from: on, born: now, hover: cut, since: now)
    }
}

/// Draws a toggle: a state at rest or in its hover motion, or a moment of a change.
enum ToggleRenderer {
    private static let fade = 200.0

    static func draw(_ look: ToggleLook, _ stage: TogglePlayback.Stage, palette: LinePalette, env: EnvironmentValues, in ctx: GraphicsContext, size: CGSize) {
        switch stage {
        case .state(let on, let hover):
            let i = on ? 1 : 0, motion = look.motions[i]
            var c = ctx
            if on && look.toggle.turn != 0 {
                c.translateBy(x: size.width / 2, y: size.height / 2)
                c.rotate(by: .degrees(look.toggle.turn))
                c.translateBy(x: -size.width / 2, y: -size.height / 2)
            }
            LineRenderer.draw(look.scenes[i], motion: motion, poses: motion.poses(at: hover), palette: palette, in: c, size: size)
        case .change(let from, let at, let age, let hover):
            var c = ctx
            let unit = min(size.width, size.height) / 24
            c.translateBy(x: (size.width - unit * 24) / 2, y: (size.height - unit * 24) / 2)
            c.scaleBy(x: unit, y: unit)
            let left = hover == nil || age >= fade ? 0 : 1 - smooth(age / fade)
            let motion = look.motions[from ? 1 : 0], poses = left > 0 ? motion.poses(at: hover).mapValues { $0.faded(left) } : [:]
            let painter = FilmPainter(toggle: look.toggle, stroke: look.stroke, palette: palette, env: env, poses: poses, fill: motion.fill)
            for view in look.film(from: from).views { painter.draw(view, at: view.s == 2 ? age : at, in: c) }
            // What shows on hover only goes as the rest of that motion does.
            guard left > 0 else { return }
            let old = look.scenes[from ? 1 : 0], ghosts = LineScene(items: old.items.filter(\.op.ghost), fill: old.fill)
            guard !ghosts.items.isEmpty else { return }
            var g = ctx
            g.opacity *= left
            LineRenderer.draw(ghosts, motion: motion, poses: motion.poses(at: hover), palette: palette, in: g, size: size)
        }
    }

    static func smooth(_ u: Double) -> Double { let u = min(1, max(0, u)); return u < 0.5 ? 4 * u * u * u : 1 - pow(-2 * u + 2, 3) / 2 }
}

extension LinePose {
    /// The pose `left` of the way from rest.
    func faded(_ left: Double) -> LinePose {
        func near(_ v: Double?, _ home: Double) -> Double? { v.map { home + ($0 - home) * left } }
        return LinePose(x: near(x, 0), y: near(y, 0), r: near(r, 0), s: near(s, 1), sx: near(sx, 1), sy: near(sy, 1),
                        a: near(a, 1), w: near(w, 1), gx: near(gx, 1), gy: near(gy, 1), clip: nil, clipY: nil, o: o)
    }
}

/// Draws the views of a film at a moment.
private struct FilmPainter {
    let toggle: LineToggle
    let stroke: Double
    let palette: LinePalette
    let env: EnvironmentValues
    /// What is left of a hover motion, by layer.
    let poses: [String: LinePose]
    let fill: Bool
    private static let box = Path(CGRect(x: -6, y: -6, width: 36, height: 36))

    func draw(_ view: FilmView, at ms: Double, in ctx: GraphicsContext) {
        let alpha = min(1, max(0, toggle.value(view.a, ms)))
        guard alpha > 0 else { return }
        var c = ctx
        c.concatenate(toggle.matrix(view.m, ms))
        if let clip = view.c { c.clip(to: toggle.path(clip, ms)) }
        if view.s != 2, let all = poses["all"] { c.concatenate(all.transform); c.opacity *= min(1, max(0, all.a ?? 1)) }
        c.opacity *= alpha
        c.drawLayer { root in
            for item in view.i {
                if item.q?.isEmpty ?? true { paint(item, view, ms, mask: false, in: root); continue }
                root.drawLayer { layer in
                    paint(item, view, ms, mask: false, in: layer)
                    for mask in item.q ?? [] {
                        var m = layer
                        m.blendMode = .destinationIn
                        m.drawLayer { mc in
                            mc.fill(Self.box, with: .color(.white))
                            for hole in mask { paint(hole, view, ms, mask: true, in: mc) }
                        }
                    }
                }
            }
        }
    }

    private func paint(_ item: FilmItem, _ view: FilmView, _ ms: Double, mask: Bool, in ctx: GraphicsContext) {
        var c = ctx, alpha = toggle.value(item.a, ms), drawn = toggle.value(item.w, ms)
        var path = toggle.path(item.d, ms)
        if view.s != 2, let q = poses[item.k] {
            c.concatenate(q.transform)
            alpha *= q.a ?? 1
            if let w = q.w { drawn = min(drawn, w) }
            let gx = q.gx ?? 1, gy = q.gy ?? 1
            if gx != 1 || gy != 1 {
                let ox = q.o?.x ?? 12, oy = q.o?.y ?? 12
                path = path.applying(CGAffineTransform(translationX: ox, y: oy).scaledBy(x: gx, y: gy).translatedBy(x: -ox, y: -oy))
            }
        }
        alpha = min(1, max(0, alpha))
        guard alpha > 0 else { return }
        c.concatenate(toggle.matrix(item.m, ms))
        let black = mask && (item.f ?? item.s)?.from == .black
        if black { c.blendMode = .destinationOut }
        func shading(_ ink: FilmInk) -> GraphicsContext.Shading { .color(mask ? .white : color(ink, ms)) }
        let line = item.s != nil && drawn >= 0.01 ? item.b.map { CGFloat(round3(($0[0] * stroke + $0[1]) * toggle.value(item.x, ms))) } : nil
        let draw = { (d: GraphicsContext) in
            if let f = item.f { d.fill(path, with: shading(f), style: FillStyle(eoFill: item.e == 1)) }
            if let s = item.s, let line, line > 0 {
                let length = drawn < 1 ? LineRenderer.pathLength(path) : 0
                d.stroke(path, with: shading(s), style: StrokeStyle(lineWidth: line, lineCap: item.u == 1 ? .butt : .round, lineJoin: item.j == 1 ? .miter : .round,
                                                                  miterLimit: 4, dash: drawn < 1 ? [CGFloat(max(0, drawn)) * length, 2 * length] : []))
            }
        }
        if alpha < 1 {
            c.opacity *= alpha
            c.drawLayer { inner in
                inner.blendMode = .normal
                draw(inner)
            }
        } else { draw(c) }
    }

    private func color(_ ink: FilmInk, _ ms: Double) -> Color {
        guard let to = ink.to else { return palette.color(ink.from) }
        let u = Float(min(1, max(0, toggle.value(ink.track, ms)))), a = palette.color(ink.from).resolve(in: env), b = palette.color(to).resolve(in: env)
        func mix(_ x: Float, _ y: Float) -> Double { Double(x + (y - x) * u) }
        return Color(.sRGB, red: mix(a.red, b.red), green: mix(a.green, b.green), blue: mix(a.blue, b.blue), opacity: mix(a.opacity, b.opacity))
    }
}

/// The body of `KubaiLineIcon` for an icon with two states.
struct LineToggleView: View {
    let toggle: LineToggle
    let isOn: Bool?
    let size: CGFloat?
    let strokeWidth: Double
    let variant: KubaiLineVariant
    let color: Color
    let background: Color?
    let badge: Color?
    let label: String?

    @State private var playback: TogglePlayback
    @State private var hovered = false
    @State private var tapped = false
    @State private var taps = 0
    @State private var run = 0
    @State private var animating = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.self) private var env

    init(toggle: LineToggle, isOn: Bool?, size: CGFloat?, strokeWidth: Double, variant: KubaiLineVariant, color: Color, background: Color?, badge: Color?, label: String?) {
        self.toggle = toggle; self.isOn = isOn; self.size = size; self.strokeWidth = strokeWidth; self.variant = variant
        self.color = color; self.background = background; self.badge = badge; self.label = label
        _playback = State(initialValue: TogglePlayback(on: isOn ?? false))
    }

    private static func now() -> Double { Date().timeIntervalSinceReferenceDate * 1000 }
    private var on: Bool { isOn ?? tapped }

    var body: some View {
        let look = ToggleLook(toggle, variant: variant, stroke: strokeWidth)
        let bg = background ?? (colorScheme == .dark ? .black : .white)
        let palette = LinePalette.derived(dark: color, background: bg, badge: badge, in: env)
        TimelineView(.animation(paused: !animating)) { tl in
            Canvas { ctx, size in
                guard let look else { return }
                ToggleRenderer.draw(look, playback.stage(look, at: tl.date.timeIntervalSinceReferenceDate * 1000), palette: palette, env: env, in: ctx, size: size)
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .frame(width: size, height: size)
        .contentShape(Rectangle())
        .modifier(IconAccessibility(label: label))
        .modifier(PointerHover { hovered = $0 })
        .modifier(TapToggle(enabled: isOn == nil) {
            tapped = toggle.staysOn || !tapped
            taps += 1
        })
        .onChange(of: hovered) { _, over in
            guard let look else { return }
            playback.hover(over, look, at: Self.now(), reduceMotion: reduceMotion)
            run += 1
        }
        .onChange(of: on) { _, value in
            guard let look else { return }
            playback.turn(value, look, at: Self.now(), reduceMotion: reduceMotion)
            run += 1
        }
        // A tap on something that reports itself done is taken back after a while.
        .task(id: taps) {
            guard let back = toggle.back, taps > 0 else { return }
            try? await Task.sleep(for: .milliseconds(back))
            if !Task.isCancelled { tapped = false }
        }
        // Keeps the timeline running while anything moves.
        .task(id: run) {
            guard let look, run > 0 else { return }
            animating = true
            while !Task.isCancelled && playback.isRunning(look, at: Self.now()) {
                try? await Task.sleep(for: .milliseconds(100))
            }
            if !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(34))
                animating = false
            }
        }
    }
}
