package flat

import (
	"compress/flate"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"math"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

type motion struct {
	span  float64
	loops bool
	at    func(float64) layers
}

type scene struct {
	SVG   string
	Fx    []spec
	Ghost []string
	Moves map[string]spec
	Ms    float64
	Cuts  [][]cut
	// V is a line scene's variant and G the stroke width its geometry was drawn at.
	V string
	G float64
	// Tone is the semantic colour of the icon's corner badge, on the first scene only.
	Tone string
	motion
}

// Variant is how a line icon is drawn. Two-tone icons have no variants.
type Variant int

const (
	// Outline draws lines in one color.
	Outline Variant = iota
	// LineDuo draws the inner and key parts in the light tone, under the dark lines.
	LineDuo
	// Fill fills closed shapes and knocks out their details.
	Fill
	// SolidTint draws the dark lines over areas filled in a light tone.
	SolidTint
)

var variantNames = [...]string{"outline", "line-duo", "fill", "solid-tint"}

// RegularWidth is the stroke width a line icon is drawn at unless asked otherwise.
const RegularWidth = 2

// StrokeWidth is the stroke width a line icon is drawn at for w: any width above 0, else RegularWidth.
func StrokeWidth(w float64) float64 {
	if !(w > 0) || math.IsInf(w, 1) {
		return RegularWidth
	}
	return math.Round(w*1000) / 1000
}

// Paint is the colors an icon is drawn in, as #RRGGBB: its lines or accent, its light tone, the tone a SolidTint line icon fills areas with, and its corner badge.
type Paint struct{ Ink, Light, Fill, Badge string }

// Icon holds a single lazy definition. Each generated function references only its own blob.
type Icon struct {
	once   sync.Once
	name   string
	scenes []scene
	toggle *toggle
}

func (d *Icon) Name() string { return d.name }
func Load(d *Icon, name, blob string) *Icon {
	d.once.Do(func() {
		d.name = name
		r := flate.NewReader(base64.NewDecoder(base64.StdEncoding, strings.NewReader(blob)))
		defer r.Close()
		if err := json.NewDecoder(r).Decode(&d.scenes); err != nil {
			panic(err)
		}
		for i := range d.scenes {
			d.scenes[i].ready()
		}
	})
	return d
}

// ready sets up the motion of a scene read from a blob.
func (s *scene) ready() {
	if s.V != "" {
		s.motion = lineMotion(s, s.V == "fill")
		return
	}
	s.span = s.Ms
	if s.span == 0 {
		s.span = 480
		for _, p := range s.Moves {
			for k := range rest {
				s.span = max(s.span, 480+110*float64(len(array(p[k]))-1))
			}
		}
	}
}

// Player is owned by a single view. Shared icon definitions never retain frames.
type Player struct {
	s           *scene
	width       float64
	start       time.Time
	stopAt      float64
	on, running bool
	from        layers
	// turn plays an icon with two states instead.
	turn *turning
}

// scene is a line icon's scene in variant v whose geometry is nearest stroke width w, the first of two as near, as on the web; or the two-tone icon's one scene.
func (d *Icon) scene(v Variant, w float64) *scene {
	if d.scenes[0].V == "" {
		return &d.scenes[0]
	}
	name := variantNames[0]
	if v > 0 && int(v) < len(variantNames) {
		name = variantNames[v]
	}
	var best *scene
	for i := range d.scenes {
		if s := &d.scenes[i]; s.V == name && (best == nil || math.Abs(s.G-w) < math.Abs(best.G-w)) {
			best = s
		}
	}
	return best
}

// Set chooses the scene for variant v at stroke width w (see StrokeWidth) and turns the hover on or off at now; still jumps to the new pose.
func (p *Player) Set(d *Icon, v Variant, w float64, on, still bool, now time.Time) {
	w = StrokeWidth(w)
	p.choose(d.scene(v, w), w, on, still, now)
}
func (p *Player) choose(s *scene, w float64, on, still bool, now time.Time) {
	if p.s != s {
		*p = Player{s: s}
	}
	p.width = w
	if still {
		p.running = false
		p.on = on
		p.from = nil
		return
	}
	if on == p.on {
		return
	}
	if s.at == nil {
		p.from, _ = p.pose(now)
		p.running = true
		p.start = now
	} else if on && (!s.loops || !p.running) {
		p.running = true
		p.start = now
	} else if !on && s.loops && p.running {
		elapsed := float64(now.Sub(p.start)) / float64(time.Millisecond)
		p.stopAt = math.Ceil(max(elapsed, 1)/s.span) * s.span
	}
	p.on = on
}
func (p *Player) Timing() (float64, bool) { return p.s.span, p.s.loops }
func (p *Player) pose(now time.Time) (layers, bool) {
	s := p.s
	t := max(0, float64(now.Sub(p.start))/float64(time.Millisecond))
	if s.at == nil {
		duration := s.span
		if !p.on {
			duration = 360
		}
		if !p.running {
			t = duration
		}
		p.running = t < duration
		return s.duo(t, p.from, p.on), p.running
	}
	if !p.running {
		return s.atRest(), false
	}
	if s.loops {
		if !p.on && t >= p.stopAt {
			p.running = false
		}
	} else if t >= s.span {
		p.running = false
	}
	if !p.running {
		return s.atRest(), false
	}
	return s.at(t), true
}
func (s *scene) atRest() layers {
	if !s.loops {
		return s.at(s.span)
	}
	l := layers{}
	for _, k := range s.Ghost {
		l[k] = pose{"a": 0}
	}
	return l
}
func (p *Player) Frame(now time.Time, c Paint) ([]byte, bool) {
	if p.turn != nil {
		return p.turn.frame(now, c)
	}
	l, more := p.pose(now)
	return []byte(p.s.render(l, c, p.width)), more
}

var widthSlot = regexp.MustCompile(`@sw\{([^;}]+);([^}]+)\}`)

// widths writes each stroke width a·s + b for stroke width s.
func widths(svg string, s float64) string {
	return widthSlot.ReplaceAllStringFunc(svg, func(slot string) string {
		m := widthSlot.FindStringSubmatch(slot)
		a, _ := strconv.ParseFloat(m[1], 64)
		b, _ := strconv.ParseFloat(m[2], 64)
		return num(a*s + b)
	})
}
func num(x float64) string { return strconv.FormatFloat(math.Round(x*1000)/1000, 'f', -1, 64) }
func (s *scene) render(l layers, c Paint, width float64) string {
	size := 24
	if s.at == nil {
		size = 16
	}
	defs, body := s.content(l, c, width, false)
	return document(size, defs, body)
}

// document is an SVG size units square.
func document(size int, defs, body string) string {
	if defs != "" {
		defs = "<defs>" + defs + "</defs>"
	}
	return fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" fill="none">%s%s</svg>`, size, size, size, size, defs, body)
}

// content writes a pose of the scene: the clip paths it uses, and what is drawn. With ghosts, it draws only the layers that hover alone shows.
func (s *scene) content(l layers, c Paint, width float64, ghosts bool) (defs, body string) {
	origin := 12.
	if s.at == nil {
		origin = 8
	}
	var b strings.Builder
	inMask := false
	svg := strings.NewReplacer("@ink", c.Ink, "@light", c.Light, "@fill", c.Fill, "@badge", c.Badge).Replace(s.SVG)
	if s.V != "" {
		svg = widths(svg, width)
	}
	for {
		before, after, ok := strings.Cut(svg, "@{")
		b.WriteString(before)
		if i, j := strings.LastIndex(before, "<mask"), strings.LastIndex(before, "</mask"); i != j {
			inMask = i > j
		}
		if !ok {
			break
		}
		var k string
		k, svg, _ = strings.Cut(after, "}")
		if ghosts && !inMask && k != "all" && !slices.Contains(s.Ghost, k) {
			b.WriteString(` display="none"`)
			continue
		}
		v := l[k]
		if v == nil {
			continue
		}
		x, y := v.g("ox", origin), v.g("oy", origin)
		scale := v.g("s", 1)
		fmt.Fprintf(&b, ` transform="translate(%s %s) rotate(%s) scale(%s %s) translate(%s %s)"`, num(x+v["x"]), num(y+v["y"]), num(v["r"]), num(scale*v.g("sx", 1)), num(scale*v.g("sy", 1)), num(-x), num(-y))
		if a, ok := v["a"]; ok {
			fmt.Fprintf(&b, ` opacity="%s"`, num(clamp(a)))
		}
		if w, ok := v["w"]; ok {
			fmt.Fprintf(&b, ` stroke-dasharray="%s 2"`, num(clamp(w)))
			if w < .01 {
				b.WriteString(` stroke-opacity="0"`)
			}
		}
		_, cx := v["clip"]
		_, cy := v["clipY"]
		if cx || cy {
			b.WriteString(` clip-path="url(#scan)"`)
			defs = fmt.Sprintf(`<clipPath id="scan"><rect x="-6" y="-6" width="%s" height="%s"/></clipPath>`, num(6+v.g("clip", 30)), num(6+v.g("clipY", 30)))
		}
	}
	result := b.String()
	if strings.Contains(result, "@d{") {
		result = dashes(result, l)
	}
	if len(s.Cuts) > 0 {
		var cuts string
		result, cuts = s.clips(result, l, origin, width)
		defs += cuts
	}
	return bend(defs, l), bend(result, l)
}

var zeroColor color

// mix is c mixed toward white, share parts of c in 100, as CSS color-mix() in sRGB.
func mix(c color, share int) string {
	r, g, b := rgb(c)
	m := func(v int) int { return int(math.Round(float64(v*share+255*(100-share)) / 100)) }
	return fmt.Sprintf("#%02X%02X%02X", m(r), m(g), m(b))
}

// paint resolves the colors of o: a line icon's light tone and fill tone are its color mixed toward white, at 42% and 20% as on the web, a two-tone icon's light body at 40%; the badge takes the icon's color unless BadgeColor or SemanticBadge says otherwise.
func (ic *Icon) paint(o Options) Paint {
	ink := o.Color
	line := ic.scenes[0].V != ""
	if !line && ink == zeroColor {
		ink = defaultBlue
	}
	p := Paint{Ink: hex(ink), Badge: hex(ink)}
	if line {
		p.Light, p.Fill = mix(ink, 42), mix(ink, 20)
	} else {
		r, g, b := rgb(ink)
		tint := func(c int) int { return (2*c + 3*255 + 2) / 5 }
		p.Light = fmt.Sprintf("#%02X%02X%02X", tint(r), tint(g), tint(b))
	}
	if o.Light != zeroColor {
		p.Light = hex(o.Light)
	}
	if o.FillColor != zeroColor {
		p.Fill = hex(o.FillColor)
	}
	if o.BadgeColor != zeroColor {
		p.Badge = hex(o.BadgeColor)
	}
	if o.SemanticBadge && ic.scenes[0].Tone != "" {
		p.Badge = ic.scenes[0].Tone
	}
	return p
}

// variant is the variant o asks for: Fill when only the older Fill switch is on.
func (o Options) variant() Variant {
	if o.Variant == Outline && o.Fill {
		return Fill
	}
	return o.Variant
}
