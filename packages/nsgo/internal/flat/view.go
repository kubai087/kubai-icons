package flat

import (
	"fmt"
	"time"

	"github.com/nsgo-dev/nsgo/core"
)

type color = core.Color

var defaultBlue = core.RGB(0x5A76F2)

func rgb(c color) (int, int, int) {
	r, g, b, _ := c.Components()
	return int(r*255 + .5), int(g*255 + .5), int(b*255 + .5)
}

func hex(c color) string { r, g, b := rgb(c); return fmt.Sprintf("#%02X%02X%02X", r, g, b) }

type Options struct {
	// Background is the solid colour behind mask cuts. Zero means white.
	Background    core.Color
	Size          core.Points
	Color, Light  core.Color
	Fill          bool
	Hovered       func() bool
	Still         bool
	Label, TestID string
}

func (o Options) paper() string {
	if o.Background == 0 {
		return "#FFFFFF"
	}
	return hex(o.Background)
}
func (ic *Icon) SVG(o Options, hovered bool) *core.SVG {
	var p Player
	p.Set(ic, o.Fill, hovered, true, time.Time{})
	a, b := ic.colors(o)
	svg, _ := p.Frame(time.Time{}, a, b, o.paper())
	return core.MustParseSVG(svg)
}
func (ic *Icon) View(o Options) core.Node {
	return core.Func(func(cx *core.Scope) core.Node {
		size := o.Size
		if size <= 0 {
			size = 24
		}
		mouse := core.NewSignal(cx, false)
		shown := core.NewSignal(cx, ic.SVG(o, false))
		a, b := ic.colors(o)
		var p Player
		var stop func()
		var step func(time.Time)
		step = func(t time.Time) {
			svg, more := p.Frame(t, a, b, o.paper())
			shown.Set(core.MustParseSVG(svg))
			stop = nil
			if more {
				stop = cx.RequestAnimationFrame(step)
			}
		}
		cx.Effect(func() {
			on := (!o.Still && mouse.Get()) || (o.Hovered != nil && o.Hovered())
			now := cx.Now()
			p.Set(ic, o.Fill, on, cx.Env().ReduceMotion(), now)
			if stop != nil {
				stop()
			}
			step(now)
		})
		style := core.Style{Width: core.Pt(size), Height: core.Pt(size)}
		return core.View{Style: style, TestID: o.TestID, OnMouseEnter: func(core.MouseEvent) { mouse.Set(true) }, OnMouseLeave: func(core.MouseEvent) { mouse.Set(false) }, Children: []core.Node{core.SVGView{SVGFunc: shown.Get, Label: o.Label, Style: style}}}
	})
}
