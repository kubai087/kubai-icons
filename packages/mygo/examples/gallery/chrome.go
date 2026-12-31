package main

import (
	"fmt"
	"strings"

	"github.com/egoist/mygo"
	"github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/all"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

func (g *gallery) header(v *galleryView, compact, roomy *ui.Memo[bool]) {
	c := ui.Current()
	ui.Row().Style(
		style.Padding(14, 20),
		style.Gap(14),
		style.Align(style.Center),
		style.BorderWidth(0, 0, 1, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		kubai.Shapes().View(kubai.Options{Size: 34, Label: say(c).title})
		ui.Column().Style(style.Gap(2), style.Shrink(1)).Children(func() {
			ui.Text(func() string { return say(c).title }).Style(style.FontSize(18), style.FontWeight(style.Bold))
			ui.Show(func() bool { return !compact.Get() }, func() {
				ui.Text(func() string { return say(c).tagline }).Style(style.FontSize(12), style.TextColor(style.Palette.TextMuted), style.MaxLines(1))
			})
		})
		ui.Spacer()
		ui.Show(roomy.Get, func() {
			ui.Row().Style(
				style.Gap(10),
				style.Align(style.Center),
				style.Padding(6, 6, 6, 12),
				style.Radius(8),
				style.Background(style.Palette.Surface),
				style.BorderWidth(1),
				style.BorderColor(style.Palette.Border),
			).Children(func() {
				ui.Text(func() string { return say(c).install }).Style(style.Font("monospace"), style.FontSize(12)).Selectable()
				ui.Button(func() string {
					w := say(c)
					if v.copied.Get() == w.install {
						return w.copied
					}
					return w.copy
				}).OnClick(func() {
					v.copy(c, say(c).install)
				})
			})
		})
		ui.Link(func() string { return say(c).github }, repoURL)
		ui.Link(func() string { return say(c).docs }, docsURL)
		ui.Button(func() string { return say(c).otherLang }).Label(func() string { return say(c).otherLang }).OnClick(func() {
			if say(c).zh {
				mygo.App.SetLocale("en")
			} else {
				mygo.App.SetLocale("zh-Hans")
			}
		})
	})
}

func (g *gallery) sidebar(v *galleryView) {
	c := ui.Current()
	ui.Column().Style(
		style.Width(232),
		style.NoShrink(true),
		style.MinHeight(0),
		style.BorderWidth(0, 1, 0, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		ui.ScrollView().Style(style.Grow(1), style.MinHeight(0)).Children(func() {
			ui.Column().Style(style.Padding(12, 10), style.Gap(2)).Children(func() {
				item := func(id string, labelFn func() string, icon *kubai.Icon) {
					rowHovered := ui.NewSignal(false)
					row := ui.Row().Style(
						style.Gap(10),
						style.Align(style.Center),
						style.Padding(6, 10),
						style.Radius(8),
						style.Cursor(style.CursorPointer),
						style.Dynamic(func() style.Attr {
							if v.category.Get() == id {
								return style.Background(style.Palette.SurfacePressed)
							}
							return style.Hover(style.Background(style.Palette.SurfaceHover))
						}),
					).Label(labelFn).OnHover(rowHovered.Set).OnClick(func() {
						v.category.Set(id)
					})
					row.Children(func() {
						// The categories keep the default look whatever the toolbar sets, so that a switch redraws only the icons it shows.
						icon.View(kubai.Options{Size: 20, NoShadow: true, Hovered: rowHovered.Get})
						ui.Text(labelFn).Style(
							style.FontSize(13),
							style.Grow(1),
							style.MaxLines(1),
							style.Dynamic(func() style.Attr {
								if v.category.Get() == id {
									return style.FontWeight(style.Bold)
								}
								return style.Attr{}
							}),
						)
						ui.Text(func() string {
							bases := v.basesOnly.Get() && strings.TrimSpace(v.query.Get()) == ""
							return fmt.Sprintf("%d", g.categoryCounts(bases)[id])
						}).Style(style.FontSize(11), style.TextColor(style.Palette.TextMuted))
					})
				}
				item("", func() string { return say(c).all }, kubai.Shapes())
				ui.Box().Style(style.Height(8))
				for _, cat := range all.Categories {
					cat := cat
					item(cat.ID, func() string { return say(c).categoryName(cat.ID) }, categoryIcons[cat.ID]())
				}
			})
		})
		g.linksBlock()
	})
}

// linksBlock lists the related sites under the categories, where it stays as they scroll.
func (g *gallery) linksBlock() {
	c := ui.Current()
	ui.Column().Style(
		style.Padding(14, 20),
		style.Gap(10),
		style.NoShrink(true),
		style.BorderWidth(1, 0, 0, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		ui.Text(func() string { return say(c).links }).Style(style.FontSize(11), style.FontWeight(style.Bold), style.TextColor(style.Palette.TextMuted))
		for _, l := range links {
			l := l
			rowHovered := ui.NewSignal(false)
			row := ui.Row().Style(style.Gap(10), style.Align(style.Center)).OnHover(rowHovered.Set)
			row.Children(func() {
				l.icon().View(kubai.Options{Size: 20, NoShadow: true, Hovered: rowHovered.Get})
				ui.Link(l.name, l.url).Style(style.FontSize(13))
			})
		}
	})
}

// linksBar is the same list as a row above the footer, for a compact window, which has no sidebar.
func (g *gallery) linksBar(v *galleryView) {
	c := ui.Current()
	ui.Row().Style(
		style.Padding(8, 20),
		style.Gap(14),
		style.Wrap(true),
		style.Align(style.Center),
		style.BorderWidth(1, 0, 0, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		ui.Text(func() string { return say(c).links }).Style(style.FontSize(11), style.FontWeight(style.Bold), style.TextColor(style.Palette.TextMuted))
		for _, l := range links {
			ui.Link(l.name, l.url).Style(style.FontSize(12))
		}
	})
}

func (g *gallery) toolbar(v *galleryView, compact *ui.Memo[bool]) {
	c := ui.Current()
	ui.Column().Style(
		style.Padding(12, 16),
		style.Gap(10),
		style.BorderWidth(0, 0, 1, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		ui.Row().Style(style.Gap(12), style.Align(style.Center)).Children(func() {
			ui.SearchField(v.query).Placeholder(func() string { return say(c).search }).Label(func() string { return say(c).search }).Style(style.Grow(1))
			ui.Show(compact.Get, func() {
				ids := make([]string, 0, 1+len(all.Categories))
				ids = append(ids, "")
				for _, cat := range all.Categories {
					ids = append(ids, cat.ID)
				}
				ui.SelectNamed(v.category, ids, func(id string) string {
					w := say(c)
					if id == "" {
						return w.all
					}
					return w.categoryName(id)
				}).Label(func() string { return say(c).category })
			})
		})
		ui.Row().Style(style.Gap(14), style.Align(style.Center), style.Wrap(true)).Children(func() {
			ui.Dynamic(func() {
				w := say(c)
				ui.Segmented(v.variant, w.color, w.soft).Label(w.look)
			})
			ui.Row().Style(style.Gap(6)).Children(func() {
				for i, a := range accents {
					i, a := i, a
					ui.Box().Style(
						style.Width(20),
						style.Height(20),
						style.Radius(10),
						style.Background(a.color),
						style.Cursor(style.CursorPointer),
						style.Dynamic(func() style.Attr {
							if v.accent.Get() == i {
								return style.Of(style.BorderWidth(2), style.BorderColor(style.Palette.Text))
							}
							return style.Attr{}
						}),
					).Label(func() string { return say(c).accents[i] }).Tooltip(func() string { return say(c).accents[i] }).OnClick(func() {
						v.accent.Set(i)
					})
				}
			})
			ui.Row().Style(style.Gap(8), style.Align(style.Center)).Children(func() {
				ui.Slider(v.size, 16, 64).Label(func() string { return say(c).size }).Style(style.Width(110))
				ui.Text(func() string { return fmt.Sprintf("%.0f", v.size.Get()) }).Style(style.FontSize(12), style.TextColor(style.Palette.TextMuted), style.Width(20))
			})
			ui.Spacer()
			ui.Row().Style(style.Gap(8), style.Align(style.Center)).Children(func() {
				// A search looks through every version, so the switch has nothing to do meanwhile.
				searching := ui.NewMemo(func() bool { return strings.TrimSpace(v.query.Get()) != "" })
				ui.SwitchBase(v.basesOnly).Label(func() string { return say(c).basesOnly }).Disabled(searching.Get).Tooltip(func() string {
					if searching.Get() {
						return say(c).searchAll
					}
					return ""
				})
				ui.Text(func() string { return say(c).basesOnly }).Style(
					style.FontSize(13),
					style.MaxLines(1),
					style.Dynamic(func() style.Attr {
						if searching.Get() {
							return style.TextColor(style.Palette.TextMuted)
						}
						return style.Attr{}
					}),
				).Tooltip(func() string {
					if searching.Get() {
						return say(c).searchAll
					}
					return ""
				})
			})
		})
	})
}

func (g *gallery) footer(v *galleryView, entries *ui.Memo[[]all.Entry]) {
	c := ui.Current()
	ui.Row().Style(
		style.Padding(8, 20),
		style.Gap(6),
		style.Align(style.Center),
		style.BorderWidth(1, 0, 0, 0),
		style.BorderColor(style.Palette.Border),
	).Children(func() {
		ui.Text(func() string {
			w := say(c)
			status := w.hint
			if !c.Preferences().Hover() {
				status = w.hintTouch
			}
			if copied := v.copied.Get(); copied != "" {
				status = fmt.Sprintf(w.copiedCall, copied)
			}
			count := w.count
			if v.basesOnly.Get() && strings.TrimSpace(v.query.Get()) == "" {
				count = w.countBases
			}
			return fmt.Sprintf(count+" · %s", len(entries.Get()), kubai.Count, status)
		}).Style(style.FontSize(12), style.TextColor(style.Palette.TextMuted), style.MaxLines(1), style.Shrink(1))
		ui.Spacer()
		muted := func(s func() string) {
			ui.Text(s).Style(style.FontSize(12), style.TextColor(style.Palette.TextMuted))
		}
		muted(func() string { return say(c).credit })
		ui.Link(func() string { return say(c).upstream }, upstreamURL).Style(style.FontSize(12))
		muted(func() string {
			w := say(c)
			return "(" + w.mit + ") · " + w.unofficial + " · " + w.drawnBy
		})
	})
}
