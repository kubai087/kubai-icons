import SwiftUI
import XCTest
@testable import KubaiIcons

/// The line icons with two states.
final class LineToggleTests: XCTestCase {
    private func look(_ name: KubaiLineToggleName, _ variant: KubaiLineVariant = .outline, stroke: Double = 2) throws -> ToggleLook {
        try XCTUnwrap(ToggleLook(XCTUnwrap(LineToggles.toggle(name), name.rawValue), variant: variant, stroke: stroke), name.rawValue)
    }

    func testEveryNameHasAToggle() throws {
        XCTAssertEqual(KubaiLineToggleName(rawValue: "mic-toggle"), .micToggle)
        for name in KubaiLineToggleName.allCases {
            let toggle = try look(name).toggle
            XCTAssertEqual(toggle.films.count, 4, name.rawValue)
            for film in toggle.films.joined().joined() { XCTAssertFalse(film.views.isEmpty, name.rawValue); XCTAssertLessThanOrEqual(film.calm, film.length, name.rawValue) }
        }
    }

    func testFilmsReadAsOnTheWeb() throws {
        guard let dir = ProcessInfo.processInfo.environment["KUBAI_MOTION_REFERENCE"] else {
            throw XCTSkip("Set KUBAI_MOTION_REFERENCE to the directory tools/line-film-reference.mjs writes")
        }
        let file = URL(fileURLWithPath: dir).appendingPathComponent("line-toggle-reference.json")
        let reference = try JSONDecoder().decode([String: [[Double]]].self, from: Data(contentsOf: file))
        XCTAssertEqual(reference.count, KubaiLineToggleName.allCases.count, "the reference is for another set")
        var checked = 0
        for (name, rows) in reference {
            let toggle = try look(XCTUnwrap(KubaiLineToggleName(rawValue: "\(name)-toggle"), name)).toggle
            for row in rows {
                let film = toggle.films[Int(row[0])][Int(row[1])][Int(row[2])], ms = row[3]
                var n: [Double] = []
                func six(_ m: Int?, _ t: Double) { let q = toggle.matrix(m, t); n += [q.a, q.b, q.c, q.d, q.tx, q.ty].map(Double.init) }
                func item(_ i: FilmItem, _ t: Double) {
                    six(i.m, t)
                    let shape = toggle.outline(i.d, t).numbers
                    n += [toggle.value(i.a, t), toggle.value(i.w, t), toggle.value(i.x, t), Double(shape.count), shape.enumerated().reduce(0) { $0 + $1.element * Double($1.offset % 7 + 1) }]
                    for mask in i.q ?? [] { for hole in mask { item(hole, t) } }
                }
                for view in film.views {
                    let t = view.s == 2 ? ms + 20 : ms
                    n.append(Double(view.s)); six(view.m, t); n.append(toggle.value(view.a, t))
                    for i in view.i { item(i, t) }
                }
                let want = row.dropFirst(4)
                XCTAssertEqual(n.count, want.count, "\(name) \(row.prefix(4))")
                for (a, b) in zip(n, want) where abs(a - b) > 0.001 { XCTFail("\(name) \(row.prefix(4)): web \(b), Swift \(a)"); return }
                checked += n.count
            }
        }
        print("Toggle films: \(checked) values across \(reference.count) icons")
    }

    func testATurnRunsAndRests() throws {
        let look = try look(.bookmarkToggle)
        var p = TogglePlayback(on: false)
        XCTAssertEqual(p.stage(look, at: 0), .state(false, hover: nil))
        p.turn(true, look, at: 100, reduceMotion: false)
        XCTAssertEqual(p.stage(look, at: 100), .change(from: false, at: 0, age: 0, hover: nil))
        XCTAssertEqual(p.stage(look, at: 160), .change(from: false, at: 60, age: 60, hover: nil))
        XCTAssertEqual(p.stage(look, at: 100 + look.film(from: false).length), .state(true, hover: nil))
        XCTAssertFalse(p.isRunning(look, at: 5000))
    }

    func testASecondTurnGoesBackWithoutAJump() throws {
        for name in KubaiLineToggleName.allCases {
            let look = try look(name)
            var p = TogglePlayback(on: false)
            p.turn(true, look, at: 0, reduceMotion: false)
            p.turn(false, look, at: 120, reduceMotion: false)
            var last = 120.0, now = 120.0, rested = false
            while now < 2000 {
                guard case .change(let from, let at, let age, _) = p.stage(look, at: now) else { rested = true; break }
                XCTAssertFalse(from, name.rawValue)
                XCTAssertEqual(age, now, accuracy: 1e-9)
                XCTAssertLessThan(abs(at - last), 8 * 2.3, name.rawValue)
                last = at
                now += 8
            }
            XCTAssertTrue(rested, name.rawValue)
            XCTAssertLessThan(now, 500, name.rawValue)
            XCTAssertEqual(p.stage(look, at: now), .state(false, hover: nil), name.rawValue)
        }
    }

    func testAHoverCutShortGoesOnUnderTheChange() throws {
        let look = try look(.bellToggle)
        var p = TogglePlayback(on: true)
        p.hover(true, look, at: 0, reduceMotion: false)
        XCTAssertEqual(p.stage(look, at: 150), .state(true, hover: 150))
        p.turn(false, look, at: 150, reduceMotion: false)
        XCTAssertEqual(p.stage(look, at: 190), .change(from: true, at: 40, age: 40, hover: 190))
        // The pointer is not answered while the change runs.
        p.hover(false, look, at: 200, reduceMotion: false)
        p.hover(true, look, at: 210, reduceMotion: false)
        XCTAssertEqual(p.stage(look, at: 2000), .state(false, hover: nil))
    }

    func testTheNewStatePlaysItsOwnMotion() throws {
        let name = try XCTUnwrap(KubaiLineToggleName.allCases.first { try! self.look($0).film(from: false).own })
        let look = try self.look(name), length = look.film(from: false).length
        var p = TogglePlayback(on: false)
        p.turn(true, look, at: 0, reduceMotion: false)
        XCTAssertEqual(p.stage(look, at: length + 40), .state(true, hover: 40))
        XCTAssertEqual(p.stage(look, at: length + look.motions[1].span + 1), .state(true, hover: nil))
    }

    func testReduceMotionTurnsAtOnce() throws {
        let look = try look(.micToggle)
        var p = TogglePlayback(on: false)
        p.turn(true, look, at: 0, reduceMotion: true)
        XCTAssertEqual(p.stage(look, at: 0), .state(true, hover: nil))
        p.hover(true, look, at: 5, reduceMotion: true)
        XCTAssertFalse(p.isRunning(look, at: 10))
    }

    @MainActor private func pixels(_ look: ToggleLook, _ stage: TogglePlayback.Stage) -> [UInt8] {
        struct Still: View {
            let look: ToggleLook, stage: TogglePlayback.Stage
            @Environment(\.self) var env
            var body: some View {
                Canvas { c, size in
                    ToggleRenderer.draw(look, stage, palette: .derived(dark: .black, background: .white, badge: nil, in: env), env: env, in: c, size: size)
                }.frame(width: 48, height: 48).background(.white)
            }
        }
        let renderer = ImageRenderer(content: Still(look: look, stage: stage))
        var out = [UInt8](repeating: 0, count: 48 * 48)
        let ctx = CGContext(data: &out, width: 48, height: 48, bitsPerComponent: 8, bytesPerRow: 48, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)!
        ctx.draw(renderer.cgImage!, in: CGRect(x: 0, y: 0, width: 48, height: 48))
        return out
    }

    /// Nothing jumps where a film takes over from a state or hands over to one.
    @MainActor func testFilmsBeginAndEndAtTheStates() throws {
        for name in KubaiLineToggleName.allCases {
            for stroke in [1.5, 2, 2.5] { for from in [false, true] {
                for variant in KubaiLineVariant.allCases {
                let look = try look(name, variant, stroke: stroke)
                let length = look.film(from: from).length
                for (film, state) in [(0.0, from), (length - 0.1, !from)] {
                    let a = pixels(look, .change(from: from, at: film, age: 5000, hover: nil)), b = pixels(look, .state(state, hover: nil))
                    let off = zip(a, b).filter { abs(Int($0) - Int($1)) > 90 }.count
                    XCTAssertLessThan(off, 14, "\(name.rawValue) \(variant.rawValue) \(stroke) \(from) at \(film)")
                }
            } } }
        }
    }
}
