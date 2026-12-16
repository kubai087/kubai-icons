package flat

import (
	"fmt"
	"time"

	"github.com/egoist/mygo/ui"
)

type color = ui.Color

var defaultBlue = ui.Hex("#5A76F2")

func rgb(c color) (int, int, int) { return int(c.R), int(c.G), int(c.B) }

func hex(c color) string { r, g, b := rgb(c); return fmt.Sprintf("#%02X%02X%02X", r, g, b) }

type Options struct {
	Size           float32
	Color, Light   ui.Color
	Fill           bool
	Hovered, Still bool
	Label          string
}

func (ic *Icon) SVG(o Options, hovered bool) *ui.SVG {
	var p Player
	p.Set(ic, o.Fill, hovered, true, time.Time{})
	a, b := ic.colors(o)
	svg, _ := p.Frame(time.Time{}, a, b, "")
	return ui.MustParseSVG(svg)
}
func (ic *Icon) View(c *ui.Context, o Options) ui.Element {
	size := o.Size
	if size <= 0 {
		size = 24
	}
	box := ui.Box(c).Size(size, size)
	if o.Label != "" {
		box = box.Label(o.Label)
	}
	p := ui.Local(box, "flat.motion", func() Player { return Player{} })
	p.Set(ic, o.Fill, o.Hovered || (!o.Still && box.Hovered()), c.Preferences().ReduceMotion, c.Now())
	a, b := ic.colors(o)
	return box.Draw(func(pt *ui.Painter, r ui.Rect) {
		svg, more := p.Frame(pt.Now(), a, b, "")
		if more {
			pt.AnimationFrame()
		}
		pt.Image(ui.MustParseSVG(svg), r, ui.Contain)
	})
}
