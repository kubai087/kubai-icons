package main

import (
	"fmt"
	"strings"

	"github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/all"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

// detail shows the chosen icon: large, its names, the Go code that shows it as the toolbar sets it, and the other versions of its base icon.
func (g *gallery) detail(v *galleryView) {
	c := ui.Current()
	ui.ScrollView().Style(style.Grow(1)).Children(func() {
		ui.Column().Style(style.Padding(20), style.Gap(16)).Children(func() {
			ui.Dynamic(func() {
				w := say(c)
				t := c.Theme()
				selName := v.selName.Get()
				e, ok := g.entryByName(selName)
				if !ok {
					ui.Column().Style(style.Gap(14), style.Padding(40, 8), style.Align(style.Center), style.Justify(style.Center)).Children(func() {
						kubai.Shapes().View(kubai.Options{
							Size:      72,
							ColorFunc: func() style.Color { return accents[v.accent.Get()].color },
							Variant:   kubai.Variant(v.variant.Get()),
							Hovered:   v.demoOn.Get,
							Still:     true,
						})
						ui.Text(w.pick).Style(style.FontSize(13), style.TextColor(t.TextMuted))
					})
					return
				}
				ic := e.Icon()

				ui.Column().Style(style.Gap(4)).Children(func() {
					ui.Text(w.label(e)).Style(style.FontSize(18), style.FontWeight(style.Bold))
					ui.Text(w.categoryName(e.Category)).Style(style.FontSize(12), style.TextColor(t.TextMuted))
				})

				stageHovered := ui.NewSignal(false)
				ui.Watch(stageHovered.Get, func(in, _ bool) {
					v.stageHovered.Set(in)
				})
				ui.OnCleanup(func() {
					v.stageHovered.Set(false)
				})
				stage := ui.Column().Style(
					style.Height(220),
					style.Align(style.Center),
					style.Justify(style.Center),
					style.Gap(14),
					style.Radius(14),
					style.Background(t.Background),
					style.BorderWidth(1),
					style.BorderColor(t.Border),
				).OnHover(stageHovered.Set)
				stage.Children(func() {
					ic.View(kubai.Options{
						Size:          112,
						ColorFunc:     func() style.Color { return accents[v.accent.Get()].color },
						Variant:       kubai.Variant(v.variant.Get()),
						SemanticBadge: true,
						Hovered: func() bool {
							return stageHovered.Get() || v.demoOn.Get()
						},
						Active: v.active.Get,
						Label:  w.label(e),
					})
					hint := w.previewDemo
					switch prefs := c.Preferences(); {
					case prefs.ReduceMotion:
						hint = w.previewHint // no loop then, the pointer plays it
					case !prefs.Hover():
						hint = w.previewDemoTouch
					}
					ui.Text(hint).Style(style.FontSize(11), style.TextColor(t.TextMuted))
				})
				if ic.Tap() {
					ui.Toggle(v.active, w.active)
				}

				ui.Column().Style(style.Gap(8)).Children(func() {
					row := func(k, val string, mono bool) {
						ui.Row().Style(style.Gap(10), style.Align(style.Baseline)).Children(func() {
							ui.Text(k).Style(style.FontSize(12), style.TextColor(t.TextMuted), style.Width(52))
							attrs := []style.Attr{style.FontSize(12), style.Shrink(1)}
							if mono {
								attrs = append(attrs, style.Font("monospace"))
							}
							ui.Text(val).Style(attrs...).Selectable()
						})
					}
					row(w.name, e.Name, true)
					row(w.function, "kubai."+e.GoName+"()", true)
					row(w.inCategory, w.categoryName(e.Category), false)
				})

				codeMemo := ui.NewMemo(func() string {
					return g.codeFor(e, ic, v.size.Get(), v.accent.Get(), v.variant.Get(), v.active.Get())
				})
				ui.Column().Style(style.Gap(8)).Children(func() {
					ui.Row().Style(style.Align(style.Center)).Children(func() {
						ui.Text(w.code).Style(style.FontSize(12), style.FontWeight(style.Bold))
						ui.Spacer()
						ui.PrimaryButton(func() string {
							if v.copied.Get() == codeMemo.Get() {
								return w.copied
							}
							return w.copyCode
						}).OnClick(func() {
							v.copy(c, codeMemo.Peek())
						})
					})
					pal := lightCode
					if t.Dark {
						pal = darkCode
					}
					ui.Box().Style(
						style.Padding(12, 14),
						style.Radius(10),
						style.Background(t.Background),
						style.BorderWidth(1),
						style.BorderColor(t.Border),
					).Children(func() {
						ui.Spans(func() []ui.Span {
							return highlight(strings.ReplaceAll(codeMemo.Get(), "\t", "  "), pal)
						}).Style(style.Font("monospace"), style.FontSize(12), style.LineHeight(1.5)).Selectable()
					})
				})

				versions := g.versions(e)
				if len(versions) > 1 {
					ui.Column().Style(style.Gap(8)).Children(func() {
						ui.Textf("%s · %d", w.variants, len(versions)).Style(style.FontSize(12), style.FontWeight(style.Bold))
						ui.Box().Style(style.Columns(style.Repeat(5, style.Fr(1))), style.Gap(6)).Children(func() {
							for _, ver := range versions {
								ver := ver
								cellHovered := ui.NewSignal(false)
								selected := ver.Name == e.Name
								attrs := []style.Attr{
									style.Align(style.Center),
									style.Justify(style.Center),
									style.Padding(8),
									style.Radius(8),
									style.Cursor(style.CursorPointer),
								}
								if selected {
									attrs = append(attrs, style.Background(t.SurfacePressed), style.BorderWidth(1), style.BorderColor(t.Accent))
								} else {
									attrs = append(attrs, style.Hover(style.Background(t.SurfaceHover)))
								}
								cell := ui.Column().Style(attrs...).Tooltip(w.label(ver)).OnHover(cellHovered.Set).OnClick(func() {
									v.choose(ver.Name)
								})
								cell.Children(func() {
									ver.Icon().View(kubai.Options{
										Size:          28,
										ColorFunc:     func() style.Color { return accents[v.accent.Get()].color },
										Variant:       kubai.Variant(v.variant.Get()),
										SemanticBadge: true,
										Hovered:       cellHovered.Get,
									})
								})
							}
						})
					})
				}
			})
		})
	})
}

// codeFor is the Go call that shows the icon with the toolbar's settings, leaving out the defaults.
func (g *gallery) codeFor(e all.Entry, ic *kubai.Icon, size float64, accent, variant int, active bool) string {
	var opts []string
	if size != 24 {
		opts = append(opts, fmt.Sprintf("Size: %.0f", size))
	}
	if accent != 0 {
		c := accents[accent].color
		opts = append(opts, fmt.Sprintf(`Color: style.Hex("#%02X%02X%02X")`, c.R, c.G, c.B))
	}
	if variant == 1 {
		opts = append(opts, "Variant: kubai.Soft")
	}
	if ic.Tone() != "" {
		opts = append(opts, "SemanticBadge: true")
	}
	if ic.Tap() && active {
		opts = append(opts, "Active: func() bool { return true }")
	}
	// The call breaks after the icon so that each line fits the panel, whatever the icon's name.
	if len(opts) == 0 {
		return fmt.Sprintf("kubai.%s().\n\tView(kubai.Options{})", e.GoName)
	}
	return fmt.Sprintf("kubai.%s().\n\tView(kubai.Options{\n\t\t%s,\n\t})", e.GoName, strings.Join(opts, ",\n\t\t"))
}

// versions lists the base icon of e and every composite of it.
func (g *gallery) versions(e all.Entry) []all.Entry {
	var out []all.Entry
	for _, v := range all.Entries {
		if v.Base == e.Base {
			out = append(out, v)
		}
	}
	return out
}
