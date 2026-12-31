package main

import (
	"slices"

	"github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/all"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

func (v *galleryView) startPulse(c *ui.Context, name string) {
	if v.cancelPulse != nil {
		v.cancelPulse()
		v.cancelPulse = nil
	}
	if name == "" || c.Preferences().ReduceMotion {
		v.g.pulse = ""
		v.pulse.Set("")
		return
	}
	v.g.pulse = name
	v.pulse.Set(name)
	v.cancelPulse = c.After(pulseFor, func() {
		v.cancelPulse = nil
		v.g.pulse = ""
		v.pulse.Set("")
	})
}

func (v *galleryView) startDemoLoop(c *ui.Context) {
	if v.cancelDemo != nil {
		v.cancelDemo()
		v.cancelDemo = nil
	}
	if v.stageHovered.Peek() || c.Preferences().ReduceMotion {
		v.demoOn.Set(v.stageHovered.Peek())
		return
	}
	v.demoOn.Set(false)
	var schedule func()
	schedule = func() {
		v.cancelDemo = c.After(demoIn, func() {
			v.demoOn.Set(true)
			v.cancelDemo = c.After(demoOut-demoIn, func() {
				v.demoOn.Set(false)
				v.cancelDemo = c.After(demoPeriod-demoOut, schedule)
			})
		})
	}
	schedule()
}

func (v *galleryView) startTour(c *ui.Context, entries func() []all.Entry) {
	if v.cancelTour != nil {
		v.cancelTour()
		v.cancelTour = nil
	}
	if v.g.hoverAll || c.Preferences().ReduceMotion {
		clear(v.g.tour)
		v.tourTick.Set(v.tourTick.Peek() + 1)
		return
	}
	var tick func()
	tick = func() {
		now := c.Now()
		for name, at := range v.g.tour {
			if now.Sub(at) >= tourHold {
				delete(v.g.tour, name)
			}
		}
		list := entries()
		if len(list) > 0 {
			vis := make([]int, 0, len(v.inView))
			for idx := range v.inView {
				if idx >= 0 && idx < len(list) {
					vis = append(vis, idx)
				}
			}
			slices.Sort(vis)
			if len(vis) > 0 {
				next := vis[0]
				for _, idx := range vis {
					if idx > v.g.tourAt {
						next = idx
						break
					}
				}
				v.g.tour[list[next].Name] = now
				v.g.tourAt = next
			}
		}
		v.tourTick.Set(v.tourTick.Peek() + 1)
		v.cancelTour = c.After(tourStep, tick)
	}
	v.cancelTour = c.After(tourStep, tick)
}

func (g *gallery) gridView(v *galleryView, entries *ui.Memo[[]all.Entry]) {
	c := ui.Current()
	ui.Show(func() bool { return len(entries.Get()) == 0 }, func() {
		ui.Column().Style(style.Grow(1), style.Align(style.Center), style.Justify(style.Center)).Children(func() {
			ui.Text(func() string { return say(c).empty }).Style(style.TextColor(style.Palette.TextMuted))
		})
	}, func() {
		clear(v.inView)
		cellSize := float32(v.size.Peek()) + 60
		grid := ui.GridView(entries, func(e all.Entry) string { return e.Name }, func(e all.Entry, r ui.ListRow) {
			cardHovered := ui.NewSignal(false)
			// The card fills the grid's cell, which marks the chosen item itself with its border and background; the card only lights up under the pointer.
			card := ui.Column().Style(
				style.Grow(1),
				style.Align(style.Center),
				style.Justify(style.Center),
				style.Gap(10),
				style.Padding(8),
				style.Radius(func() float32 { return c.Theme().Radius }),
				style.Cursor(style.CursorPointer),
				style.Dynamic(func() style.Attr {
					// A version chosen while the grid shows bases only marks its base lightly.
					sel := v.selName.Get()
					if sel != "" && sel != e.Name {
						if chosen, ok := g.entryByName(sel); ok && chosen.Base == e.Name && chosen.Base != chosen.Name {
							return style.Background(style.Palette.SurfacePressed)
						}
					}
					if !r.Selected() {
						return style.Hover(style.Background(style.Palette.SurfaceHover))
					}
					return style.Attr{}
				}),
			).Tooltip(e.Name).OnHover(cardHovered.Set)
			// The grid builds a row or two beyond what shows; the tour plays only what does.
			vis := card.InView(ui.InViewOptions{Amount: 0.8})
			ui.Watch(vis.Get, func(shown, _ bool) {
				if shown {
					v.inView[r.Index()] = true
				} else {
					delete(v.inView, r.Index())
				}
			})
			ui.OnCleanup(func() {
				delete(v.inView, r.Index())
			})
			card.Children(func() {
				ui.Dynamic(func() {
					e.Icon().View(kubai.Options{
						Size:          float32(v.size.Get()),
						ColorFunc:     func() style.Color { return accents[v.accent.Get()].color },
						Variant:       kubai.Variant(v.variant.Get()),
						SemanticBadge: true,
						Hovered: func() bool {
							_ = v.tourTick.Get()
							_, touring := g.tour[e.Name]
							return v.pulse.Get() == e.Name || touring || g.hoverAll || cardHovered.Get()
						},
					})
				})
				ui.Text(func() string { return say(c).label(e) }).Style(style.FontSize(11), style.TextColor(style.Palette.TextMuted), style.MaxLines(1))
			})
		}).CellSize(cellSize+28, cellSize).Select(v.selName).Style(style.Grow(1), style.MinHeight(0), style.Padding(4, 12))

		ui.Watch(v.size.Get, func(sz, _ float64) {
			cell := float32(sz) + 60
			grid.CellSize(cell+28, cell)
		})

		scrollToChosen := func(sel string) {
			if sel == "" {
				return
			}
			list := entries.Peek()
			for i, e := range list {
				if e.Name == sel {
					grid.ScrollTo(i, style.Center)
					return
				}
			}
			if chosen, ok := g.entryByName(sel); ok && chosen.Base != chosen.Name {
				for i, e := range list {
					if e.Name == chosen.Base {
						grid.ScrollTo(i, style.Center)
						return
					}
				}
			}
		}

		// Bring the chosen icon into view once the grid knows its column count from its first layout.
		gridSize := grid.Size()
		scrolledInit := false
		ui.Watch(func() float32 { return gridSize.Get().Width }, func(w, _ float32) {
			if w > 0 && !scrolledInit {
				scrolledInit = true
				scrollToChosen(v.selName.Peek())
			}
		})
		ui.Watch(v.selName.Get, func(sel, _ string) {
			if gridSize.Peek().Width > 0 {
				scrollToChosen(sel)
			}
		})
	})
}
