package flat

import (
	"compress/flate"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"math"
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
	motion
}

// Icon holds a single lazy definition. Each generated function references only its own blob.
type Icon struct {
	once   sync.Once
	name   string
	scenes []scene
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
			s := &d.scenes[i]
			if len(d.scenes) == 2 {
				s.motion = lineMotion(s, i == 1)
				continue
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
	})
	return d
}

// Player is owned by a single view. Shared icon definitions never retain frames.
type Player struct {
	s           *scene
	start       time.Time
	stopAt      float64
	on, running bool
	from        layers
}

func (d *Icon) scene(fill bool) *scene {
	if fill && len(d.scenes) > 1 {
		return &d.scenes[1]
	}
	return &d.scenes[0]
}
func (p *Player) Set(d *Icon, fill, on, still bool, now time.Time) {
	s := d.scene(fill)
	if p.s != s {
		*p = Player{s: s}
	}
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
func (p *Player) Frame(now time.Time, ink, light string) ([]byte, bool) {
	l, more := p.pose(now)
	return []byte(p.s.render(l, ink, light)), more
}
func num(x float64) string { return strconv.FormatFloat(math.Round(x*1000)/1000, 'f', -1, 64) }
func (s *scene) render(l layers, ink, light string) string {
	size, origin := 24, 12.
	if s.at == nil {
		size, origin = 16, 8
	}
	var b strings.Builder
	fmt.Fprintf(&b, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" fill="none">`, size, size, size, size)
	svg := strings.ReplaceAll(strings.ReplaceAll(s.SVG, "@ink", ink), "@light", light)
	var clip string
	for {
		before, after, ok := strings.Cut(svg, "@{")
		b.WriteString(before)
		if !ok {
			break
		}
		var k string
		k, svg, _ = strings.Cut(after, "}")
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
			clip = fmt.Sprintf(`<defs><clipPath id="scan"><rect x="-6" y="-6" width="%s" height="%s"/></clipPath></defs>`, num(6+v.g("clip", 30)), num(6+v.g("clipY", 30)))
		}
	}
	b.WriteString("</svg>")
	result := b.String()
	if strings.Contains(result, "@d{") {
		result = dashes(result, l)
	}
	if len(s.Cuts) > 0 {
		var defs string
		result, defs = s.clips(result, l, origin)
		if defs != "" {
			clip += "<defs>" + defs + "</defs>"
		}
	}
	if clip != "" {
		result = strings.Replace(result, ">", ">"+clip, 1)
	}
	if strings.Contains(result, "@[") {
		result = bend(result, l)
	}
	return result
}

var zeroColor color

func (ic *Icon) colors(o Options) (string, string) {
	ink := o.Color
	if len(ic.scenes) == 1 && ink == zeroColor {
		ink = defaultBlue
	}
	primary := hex(ink)
	if o.Light != zeroColor {
		return primary, hex(o.Light)
	}
	r, g, b := rgb(ink)
	tint := func(c int) int { return (2*c + 3*255 + 2) / 5 }
	return primary, fmt.Sprintf("#%02X%02X%02X", tint(r), tint(g), tint(b))
}
