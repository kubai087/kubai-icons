package flat

import (
	"compress/flate"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"math"
	"strings"
	"time"
)

// A line icon with two states, and the change from one to the other. The
// change is recorded from the web's state engine
// (packages/core/src/line-state.js) by tools/line-film.mjs, which also
// describes the format: tracks of values over time, read here at any moment.

// toggle holds an icon's two states and the films of its changes.
type toggle struct {
	// Rest holds the scenes of a state whose hover motion is not its icon's own.
	Rest [2][]scene
	// V is how each state is drawn: "line" never filled, "fill" always.
	V [2]string
	// Turn is the angle the on state is turned by.
	Turn float64
	// Back is after how many milliseconds something done is undone.
	Back   float64
	T      [][]float64
	D      [][]stretch
	F      [][][2]film
	states [2]*Icon
}

// film is one change: L how long it runs, C when it looks finished, O whether the new state then plays its hover motion, V what it draws, back to front.
type film struct {
	L, C float64
	O    int
	V    []filmView
}

// filmView is one of the two states during a change, or (S: 2) lines that fly off and never run backwards. M and A are tracks, C the shape it is clipped to.
type filmView struct {
	S       int
	M, A, C *int
	I       []filmItem
}

// filmItem is a path of layer K: D its shape; M, A, W and X the tracks of its matrix, its opacity, the share of its stroke that is drawn and what the stroke's width is multiplied by; B the width, B[0]·s + B[1]; E even-odd, U square ends, J mitred corners; Q the masks it is drawn through.
type filmItem struct {
	K          string
	D          int
	M, A, W, X *int
	F, S       *ink
	B          [2]float64
	E, U, J    int
	Q          [][]filmItem
}

// stretch is a stretch of time in which a shape keeps its commands and moves straight from one outline to another.
type stretch struct {
	at       float64
	cmds     string
	from, to []float64
	track    int
}

func (s *stretch) UnmarshalJSON(b []byte) error {
	return json.Unmarshal(b, &[]any{&s.at, &s.cmds, &s.from, &s.to, &s.track})
}

// ink is a color by name, or the mix of two along a track.
type ink struct {
	a, b string
	t    int
}

func (i *ink) UnmarshalJSON(b []byte) error {
	if b[0] == '"' {
		return json.Unmarshal(b, &i.a)
	}
	return json.Unmarshal(b, &[]any{&i.a, &i.b, &i.t})
}

// LoadToggle is Load for an icon that changes between off and on.
func LoadToggle(d *Icon, name string, off, on func() *Icon, blob string) *Icon {
	d.once.Do(func() {
		t := &toggle{states: [2]*Icon{off(), on()}}
		r := flate.NewReader(base64.NewDecoder(base64.StdEncoding, strings.NewReader(blob)))
		defer r.Close()
		if err := json.NewDecoder(r).Decode(t); err != nil {
			panic(err)
		}
		for i, scenes := range t.Rest {
			if scenes == nil {
				continue
			}
			for j := range scenes {
				scenes[j].ready()
			}
			t.states[i] = &Icon{name: t.states[i].name, scenes: scenes}
		}
		d.name, d.toggle, d.scenes = name, t, []scene{{V: variantNames[0]}}
	})
	return d
}

// Tap reports whether the icon has two states (see Options.Active).
func (d *Icon) Tap() bool { return d.toggle != nil }

// Back is how long an icon that reports something done, such as a copy, is meant to stay on; 0 for every other icon.
func (d *Icon) Back() time.Duration {
	if d.toggle == nil {
		return 0
	}
	return time.Duration(d.toggle.Back) * time.Millisecond
}

func side(on bool) int {
	if on {
		return 1
	}
	return 0
}

// scene is a state at rest, as it is drawn when the icon is asked for in variant v at stroke width w.
func (t *toggle) scene(on bool, v Variant, w float64) *scene {
	switch t.V[side(on)] {
	case "line":
		if v == Fill {
			v = Outline
		}
	case "fill":
		v = Fill
	}
	return t.states[side(on)].scene(v, w)
}

// film is the change from a state whose geometry is nearest stroke width w, a tie going to the regular one.
func (t *toggle) film(from bool, v Variant, w float64) *film {
	if v < 0 || int(v) >= len(variantNames) {
		v = Outline
	}
	best := 1
	for _, g := range []int{0, 2} {
		if math.Abs(1.5+float64(g)/2-w) < math.Abs(1.5+float64(best)/2-w) {
			best = g
		}
	}
	return &t.F[v][best][side(from)]
}

// read gives the values of a track at ms; without a track, rest.
func (t *toggle) read(track *int, ms float64, rest []float64) []float64 {
	if track == nil {
		return rest
	}
	all, step := t.T[*track], len(rest)+1
	n, i := len(all)/step, 0
	for i < n-1 && all[(i+1)*step] <= ms {
		i++
	}
	a := all[i*step : (i+1)*step]
	if i == n-1 || ms <= a[0] {
		return a[1:]
	}
	b := all[(i+1)*step : (i+2)*step]
	u := (ms - a[0]) / (b[0] - a[0])
	out := make([]float64, step-1)
	for k := range out {
		out[k] = a[k+1] + (b[k+1]-a[k+1])*u
	}
	return out
}

var one = []float64{1}

func (t *toggle) value(track *int, ms float64) float64 { return t.read(track, ms, one)[0] }
func (t *toggle) matrix(track *int, ms float64) affine {
	return affine(t.read(track, ms, identity[:]))
}

// outline gives the commands and numbers of a shape at ms.
func (t *toggle) outline(shape int, ms float64) (string, []float64) {
	all, i := t.D[shape], 0
	for i < len(all)-1 && all[i+1].at <= ms {
		i++
	}
	s := &all[i]
	if s.to == nil {
		return s.cmds, s.from
	}
	u := t.value(&s.track, ms)
	out := make([]float64, len(s.from))
	for k := range out {
		out[k] = s.from[k] + (s.to[k]-s.from[k])*u
	}
	return s.cmds, out
}

// turning plays a toggle's changes and, between them, the hover motion of the state it shows.
type turning struct {
	d *Icon
	v Variant
	w float64
	// on is the state turned to, from the one the change under way came from, pointer whether the pointer is over the icon.
	on, from, pointer, running bool
	// The change began at born. It stood at ms at since, running at speed towards way.
	born, since    time.Time
	at, speed, way float64
	// cut is how far into its hover motion the change cut the old state short, or -1.
	cut   float64
	hover Player
}

// Show is Set for any icon: one with two states turns to active.
func (p *Player) Show(d *Icon, v Variant, w float64, active, on, still bool, now time.Time) {
	if d.toggle == nil {
		p.Set(d, v, w, on, still, now)
		return
	}
	q := p.turn
	if q == nil || q.d != d {
		q = &turning{d: d, on: active}
		*p = Player{turn: q}
	}
	q.v, q.w = v, StrokeWidth(w)
	q.finish(now)
	if active != q.on {
		q.turnTo(active, still, now)
	}
	q.pointer = on
	if !q.running {
		q.hover.choose(d.toggle.scene(q.on, v, q.w), q.w, on, still, now)
	}
}

func since(a, b time.Time) float64 { return max(0, float64(b.Sub(a))/float64(time.Millisecond)) }
func (q *turning) film() *film     { return q.d.toggle.film(q.from, q.v, q.w) }

// run is where the change stands at now, how fast it runs, and after how many milliseconds it ended, or -1. Taken back, it slows down, turns round and hurries past the part where little moves.
func (q *turning) run(now time.Time) (at, speed, ended float64) {
	ms, length := since(q.since, now), q.film().L
	if q.way > 0 && q.speed == 1 {
		if q.at+ms >= length {
			return length, 1, length - q.at
		}
		return q.at + ms, 1, -1
	}
	at, speed = q.at, q.speed
	for t := 0.; t < ms; {
		dt, goal := min(4, ms-t), 1.
		if q.way < 0 {
			goal = -min(2.2, max(1, at/300))
		}
		speed = goal + (speed-goal)*math.Exp(-dt/30)
		at = min(at+speed*dt, length)
		t += dt
		if q.way > 0 && at >= length || q.way < 0 && at <= 0 {
			return at, speed, t
		}
	}
	return max(0, at), speed, -1
}

// finish ends a change that has run its course by now.
func (q *turning) finish(now time.Time) {
	if !q.running {
		return
	}
	_, _, ended := q.run(now)
	if ended < 0 {
		return
	}
	q.rest()
	if q.way > 0 && q.film().O == 1 {
		h := &q.hover
		h.running, h.start, h.stopAt = true, q.since.Add(time.Duration(ended*float64(time.Millisecond))), h.s.span
	}
}

// rest stops at the state turned to. The pointer over it sets off no motion: it was there before.
func (q *turning) rest() {
	q.running = false
	q.hover = Player{s: q.d.toggle.scene(q.on, q.v, q.w), width: q.w, on: q.pointer}
}

// turnTo turns to a state at now. Asked for again before it looks finished, a change goes back the way it came; still goes straight to the state.
func (q *turning) turnTo(on, still bool, now time.Time) {
	if still {
		q.on = on
		q.rest()
		return
	}
	if q.running {
		if at, speed, _ := q.run(now); q.way < 0 || at < q.film().C {
			q.on, q.at, q.speed, q.way, q.since = on, at, speed, -q.way, now
			return
		}
	}
	q.cut = -1
	if !q.running && q.hover.s != nil && q.hover.running {
		if _, more := q.hover.pose(now); more {
			q.cut = since(q.hover.start, now)
		}
	}
	q.from, q.on, q.running = !on, on, true
	q.born, q.since, q.at, q.speed, q.way = now, now, 0, 1, 1
}

// fadeTime is how long what is left of a hover motion takes to die away under a change, in ms.
const fadeTime = 200

func (q *turning) frame(now time.Time, c Paint) ([]byte, bool) {
	q.finish(now)
	t := q.d.toggle
	if !q.running {
		l, more := q.hover.pose(now)
		defs, body := q.hover.s.content(l, c, q.w, false)
		if q.on && t.Turn != 0 {
			body = fmt.Sprintf(`<g transform="rotate(%s 12 12)">%s</g>`, num(t.Turn), body)
		}
		return []byte(document(24, defs, body)), more
	}
	at, _, _ := q.run(now)
	d := drawing{t: t, c: c, w: q.w}
	age, left := since(q.born, now), 0.
	old := t.scene(q.from, q.v, q.w)
	var l layers
	if q.cut >= 0 && age < fadeTime {
		left = 1 - smooth(age/fadeTime)
		l = old.at(q.cut + age)
		d.poses = layers{}
		for k, v := range l {
			d.poses[k] = v.faded(left)
		}
		for _, k := range old.Ghost {
			delete(d.poses, k)
		}
	}
	film := q.film()
	for i := range film.V {
		v := &film.V[i]
		if v.S == 2 {
			d.ms = age
		} else {
			d.ms = at
		}
		d.view(v)
	}
	// What shows on hover only goes as the rest of that motion does.
	if left > 0 && len(old.Ghost) > 0 {
		defs, body := old.content(l, c, q.w, true)
		d.defs.WriteString(defs)
		fmt.Fprintf(&d.body, `<g opacity="%s">%s</g>`, num(left), body)
	}
	return []byte(document(24, d.defs.String(), d.body.String())), true
}

// faded is a pose, left of the way from rest.
func (p pose) faded(left float64) pose {
	out := pose{}
	for k, v := range p {
		switch k {
		case "ox", "oy":
			out[k] = v
		case "x", "y", "r":
			out[k] = v * left
		case "s", "sx", "sy", "gx", "gy", "a", "w":
			out[k] = 1 + (v-1)*left
		}
	}
	return out
}

// matrix is a pose's move, turn and scale.
func (p pose) matrix(origin float64) affine {
	x, y, scale := p.g("ox", origin), p.g("oy", origin), p.g("s", 1)
	return translate(x+p["x"], y+p["y"]).mul(rotate(p["r"])).mul(affine{scale * p.g("sx", 1), 0, 0, scale * p.g("sy", 1), 0, 0}).mul(translate(-x, -y))
}

// drawing writes the markup of one moment of a change.
type drawing struct {
	t          *toggle
	c          Paint
	w, ms      float64
	poses      layers
	defs, body strings.Builder
	id         int
}

func (d *drawing) define(format string, args ...any) string {
	id := fmt.Sprintf("kf%d", d.id)
	d.id++
	fmt.Fprintf(&d.defs, format, append([]any{id}, args...)...)
	return id
}

func (d *drawing) view(v *filmView) {
	all := d.poses["all"]
	if v.S == 2 {
		all = nil
		defer func(p layers) { d.poses = p }(d.poses)
		d.poses = nil
	}
	alpha := clamp(d.t.value(v.A, d.ms)) * clamp(all.g("a", 1))
	if alpha == 0 {
		return
	}
	attrs := ""
	if v.M != nil {
		attrs += fmt.Sprintf(` transform="%s"`, d.t.matrix(v.M, d.ms))
	}
	if alpha < 1 {
		attrs += fmt.Sprintf(` opacity="%s"`, num(alpha))
	}
	if v.C != nil {
		var b strings.Builder
		for _, s := range d.shape(*v.C, nil) {
			b.WriteString(s.str())
		}
		attrs += fmt.Sprintf(` clip-path="url(#%s)"`, d.define(`<clipPath id="%s"><path d="%s"/></clipPath>`, b.String()))
	}
	fmt.Fprintf(&d.body, "<g%s>", attrs)
	if all != nil {
		fmt.Fprintf(&d.body, `<g transform="%s">`, all.matrix(12))
	}
	for i := range v.I {
		item := &v.I[i]
		content := d.item(item)
		if content == "" {
			continue
		}
		for _, mask := range item.Q {
			content = d.through(content, mask)
		}
		d.body.WriteString(content)
	}
	if all != nil {
		d.body.WriteString("</g>")
	}
	d.body.WriteString("</g>")
}

// strand is a subpath.
type strand struct {
	cmds string
	pts  []pt
}

func (s strand) closed() bool { return strings.HasSuffix(s.cmds, "Z") }
func (s strand) str() string {
	var b strings.Builder
	k := 0
	for _, c := range s.cmds {
		b.WriteRune(c)
		n := 1
		switch c {
		case 'Z':
			n = 0
		case 'C':
			n = 3
		}
		for i := 0; i < n; i++ {
			if i > 0 {
				b.WriteByte(' ')
			}
			b.WriteString(s.pts[k].str())
			k++
		}
	}
	return b.String()
}

// points flattens the subpath, each curve into no more than most pieces.
func (s strand) points(most int) []pt {
	var out []pt
	k := 0
	for _, c := range s.cmds {
		switch c {
		case 'Z':
			if !out[len(out)-1].eq(out[0]) {
				out = append(out, out[0])
			}
		case 'C':
			a, p := out[len(out)-1], s.pts[k:k+3]
			hull := p[0].sub(a).len() + p[1].sub(p[0]).len() + p[2].sub(p[1]).len()
			n := min(most, max(4, int(math.Ceil(hull/.25))))
			for i := 1; i <= n; i++ {
				u := float64(i) / float64(n)
				v := 1 - u
				out = append(out, a.mul(v*v*v).add(p[0].mul(3*v*v*u)).add(p[1].mul(3*v*u*u)).add(p[2].mul(u*u*u)))
			}
			k += 3
		default:
			out = append(out, s.pts[k])
			k++
		}
	}
	return out
}

// shape gives the subpaths of a shape, bent as v says.
func (d *drawing) shape(place int, v pose) []strand {
	cmds, n := d.t.outline(place, d.ms)
	bx, by, ox, oy := v.g("gx", 1), v.g("gy", 1), v.g("ox", 12), v.g("oy", 12)
	var out []strand
	k := 0
	for _, part := range strings.Split(cmds, "M")[1:] {
		s := strand{cmds: "M" + part}
		count := 1
		for _, c := range part {
			switch c {
			case 'L':
				count++
			case 'C':
				count += 3
			}
		}
		for i := 0; i < count; i++ {
			s.pts = append(s.pts, pt{ox + (n[k]-ox)*bx, oy + (n[k+1]-oy)*by})
			k += 2
		}
		out = append(out, s)
	}
	return out
}

// placed is an item's transform, opacity, drawn share and stroke width at the moment, with what is left of a hover motion.
func (d *drawing) placed(i *filmItem) (v pose, m affine, alpha, drawn, width float64) {
	v = d.poses[i.K]
	m = d.t.matrix(i.M, d.ms)
	if v != nil {
		m = v.matrix(12).mul(m)
	}
	alpha = clamp(d.t.value(i.A, d.ms) * v.g("a", 1))
	drawn = min(d.t.value(i.W, d.ms), v.g("w", 1))
	if i.S != nil && drawn >= .01 {
		width = (i.B[0]*d.w + i.B[1]) * d.t.value(i.X, d.ms)
	}
	return v, m, alpha, drawn, max(0, width)
}

// item writes a path, or nothing where it does not show.
func (d *drawing) item(i *filmItem) string {
	v, m, alpha, drawn, width := d.placed(i)
	if alpha < .0005 || i.F == nil && width < .0005 {
		return ""
	}
	attrs := ""
	if m != identity {
		attrs += fmt.Sprintf(` transform="%s"`, m)
	}
	if alpha < 1 {
		attrs += fmt.Sprintf(` opacity="%s"`, num(alpha))
	}
	fill, stroke := ` fill="none"`, ""
	if i.F != nil {
		fill = fmt.Sprintf(` fill="%s"`, d.color(i.F))
		if i.E == 1 {
			fill += ` fill-rule="evenodd"`
		}
	}
	if width > 0 {
		join, end := "round", ` stroke-linecap="round"`
		if i.J == 1 {
			join = "miter"
		}
		if i.U == 1 {
			end = ""
		}
		stroke = fmt.Sprintf(` stroke="%s" stroke-width="%s" stroke-linejoin="%s"%s`, d.color(i.S), num(width), join, end)
	}
	strands := d.shape(i.D, v)
	var all strings.Builder
	for _, s := range strands {
		all.WriteString(s.str())
	}
	if stroke == "" || drawn >= 1 {
		return fmt.Sprintf(`<path d="%s"%s%s%s/>`, all.String(), attrs, fill, stroke)
	}
	// Neither toolkit scales dashes by pathLength, nor starts them anew at each subpath.
	var b strings.Builder
	fmt.Fprintf(&b, "<g%s>", attrs)
	if i.F != nil {
		fmt.Fprintf(&b, `<path d="%s"%s/>`, all.String(), fill)
	}
	total := 0.
	for _, s := range strands {
		total += size(s.points(48))
	}
	for _, s := range strands {
		fmt.Fprintf(&b, `<path d="%s" fill="none"%s stroke-dasharray="%s %s"/>`, s.str(), stroke, num(clamp(drawn)*total), num(total+1))
	}
	b.WriteString("</g>")
	return b.String()
}

// size is the length of a polyline.
func size(pts []pt) float64 {
	s := 0.
	for i := 1; i < len(pts); i++ {
		s += pts[i].sub(pts[i-1]).len()
	}
	return s
}

func (d *drawing) color(i *ink) string {
	if i.b == "" {
		return d.named(i.a)
	}
	a, b, u := rgbOf(d.named(i.a)), rgbOf(d.named(i.b)), clamp(d.t.value(&i.t, d.ms))
	m := func(k int) int { return int(math.Round(float64(a[k]) + float64(b[k]-a[k])*u)) }
	return fmt.Sprintf("#%02X%02X%02X", m(0), m(1), m(2))
}
func rgbOf(hex string) (c [3]int) {
	fmt.Sscanf(hex, "#%02x%02x%02x", &c[0], &c[1], &c[2])
	return c
}
func (d *drawing) named(name string) string {
	switch name {
	case "l":
		return d.c.Light
	case "a":
		return d.c.Fill
	case "k":
		return "#000000"
	case "w":
		return "#FFFFFF"
	}
	if name[0] == 'b' && d.c.Badge != d.c.Ink {
		return d.c.Badge
	}
	if name[0] == 'b' {
		return d.named(name[1:])
	}
	return d.c.Ink
}

func (i *filmItem) white() bool {
	if i.F != nil {
		return i.F.a == "w"
	}
	return i.S.a == "w"
}

// through shows content through a mask, whose black shapes hide it and whose white ones show it again.
func (d *drawing) through(content string, mask []filmItem) string {
	if !clipsMasks {
		var b strings.Builder
		for i := range mask {
			b.WriteString(d.item(&mask[i]))
		}
		if b.Len() == 0 {
			return content
		}
		id := d.define(`<mask id="%s" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/>%s</mask>`, b.String())
		return fmt.Sprintf(`<g mask="url(#%s)">%s</g>`, id, content)
	}
	// As clip paths: see cut. A white shape shows a copy of the content, which the black ones after it cut again.
	type hole struct {
		white  bool
		alpha  float64
		t      affine
		pieces []string
	}
	var holes []hole
	for i := range mask {
		item := &mask[i]
		v, t, alpha, drawn, width := d.placed(item)
		if alpha < .01 || item.F == nil && width < .0005 {
			continue
		}
		if _, ok := t.invert(); !ok {
			continue
		}
		c := cut{H: width / 2, R: item.U != 1}
		strands := d.shape(item.D, v)
		if item.F != nil {
			c.F = fills(strands, item.E == 1)
		}
		if width > 0 {
			for _, s := range strands {
				pts := s.points(48)
				flat := make([]float64, 0, 2*len(pts))
				for _, p := range pts {
					flat = append(flat, p.x, p.y)
				}
				c.S, c.Z, c.L = append(c.S, flat), append(c.Z, s.closed()), c.L+size(pts)
			}
		}
		holes = append(holes, hole{item.white(), alpha, t, c.pieces(nil, drawn, nil, 0)})
	}
	minus := func(content string, from int) string {
		n := 0
		var b strings.Builder
		for _, h := range holes[from:] {
			if h.white {
				continue
			}
			inv, _ := h.t.invert()
			for _, piece := range h.pieces {
				id := d.define(`<clipPath id="%s"><path d="%sZ %s" clip-rule="evenodd" transform="%s"/></clipPath>`, cover(inv), piece, h.t)
				fmt.Fprintf(&b, `<g clip-path="url(#%s)">`, id)
				n++
			}
		}
		return b.String() + content + strings.Repeat("</g>", n)
	}
	within := func(h hole) string {
		var b strings.Builder
		for _, piece := range h.pieces {
			fmt.Fprintf(&b, `<path d="%s" transform="%s"/>`, piece, h.t)
		}
		return b.String()
	}
	out := minus(content, 0)
	var fading []fade
	for i, h := range holes {
		if len(h.pieces) == 0 {
			continue
		}
		if !h.white {
			if h.alpha < .99 {
				fading = append(fading, fade{[]string{within(h)}, h.alpha})
			}
			continue
		}
		id := d.define(`<clipPath id="%s">%s</clipPath>`, within(h))
		out += minus(fmt.Sprintf(`<g clip-path="url(#%s)" opacity="%s">%s</g>`, id, num(h.alpha), content), i+1)
	}
	for _, f := range groupFades(fading) {
		id := d.define(`<clipPath id="%s">%s</clipPath>`, strings.Join(f.paths, ""))
		out += fmt.Sprintf(`<g clip-path="url(#%s)" opacity="%s">%s</g>`, id, num(1-f.alpha), content)
	}
	return out
}

// fills gives a filled shape as pieces that the even-odd rule fills whole: its subpaths one by one, unless one may be a hole in another.
func fills(strands []strand, evenOdd bool) []string {
	var out []string
	var sign float64
	holes := evenOdd
	for _, s := range strands {
		pts, area := s.points(48), 0.
		for i := range pts {
			area += pts[i].cross(pts[(i+1)%len(pts)])
		}
		if sign*area < 0 {
			holes = true
		}
		sign = math.Copysign(1, area)
		out = append(out, s.str())
	}
	if holes {
		return []string{strings.Join(out, "")}
	}
	return out
}
