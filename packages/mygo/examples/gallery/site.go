package main

import (
	"fmt"
	"slices"
	"strings"
	"time"

	"github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/all"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

const (
	repoURL     = "https://github.com/kubai087/kubai-icons/tree/master/packages/mygo"
	docsURL     = "https://pkg.go.dev/github.com/kubai087/kubai-icons/packages/mygo/kubai"
	upstreamURL = "https://icons.kubai.design/"
	// compactWidth is the window width below which the sidebar folds into a drop-down and the details open in a dialog: three columns need about this much to fit their text.
	compactWidth = 1100
	// roomyWidth is the width from which the header has room for the install command beside the title.
	roomyWidth = 1280
)

var accents = []struct {
	key   string
	color style.Color
}{
	{"blue", kubai.DefaultColor},
	{"violet", style.Hex("#8B5CF6")},
	{"pink", style.Hex("#EC4899")},
	{"orange", style.Hex("#F97316")},
	{"green", style.Hex("#22C55E")},
	{"slate", style.Hex("#64748B")},
}

// links are the related sites the gallery lists in a block of their own, each with an icon of this package.
var links = []struct {
	name, url string
	icon      func() *kubai.Icon
}{
	{"Kubai Icons", upstreamURL, kubai.Shapes},
	{"MyGo", "https://mygo.run/", kubai.Rocket},
	{"Awesome MyGo", "https://awesomemygo.dev/", kubai.Star},
	{"AI Logo", "https://ailogo.yldm.ai/", kubai.Sparkles},
}

// categoryIcons is the icon each category shows in the sidebar.
var categoryIcons = map[string]func() *kubai.Icon{
	"files": kubai.Folder, "text": kubai.Bold, "interface": kubai.Bookmark, "layout": kubai.LayoutDashboard,
	"arrows": kubai.ArrowRight, "communication": kubai.Mail, "people": kubai.Hand, "security": kubai.Lock,
	"devices": kubai.Smartphone, "media": kubai.Camera, "charts": kubai.ChartBar, "commerce": kubai.CreditCard,
	"time": kubai.Clock, "weather": kubai.CloudSun, "nature": kubai.Flower, "home": kubai.Armchair,
	"food": kubai.Burger, "travel": kubai.Compass, "transport": kubai.Car, "tools": kubai.Hammer,
	"development": kubai.Code, "science": kubai.Atom, "education": kubai.GraduationCap, "health": kubai.HeartPulse,
	"sports": kubai.Basketball, "shapes": kubai.Shapes,
	"clothing": kubai.Shirt, "power": kubai.Plug, "music": kubai.Music, "animals": kubai.Cat,
	"kitchen": kubai.CookingPot, "buildings": kubai.Building, "games": kubai.Gamepad,
}

type gallery struct {
	query     string
	category  string // "" for every category
	accent    int
	variant   int
	size      float64
	basesOnly bool
	hoverAll  bool

	selName string // the chosen icon, which outlives a new search
	active  bool   // the toggled state the preview shows, for icons a click toggles

	pulse string // the icon the grid plays once because it was just chosen

	tour   map[string]time.Time // the icons the grid plays on its own, by when each started
	tourAt int                  // the item the tour played last

	copied string // what was copied last, the install command or a Go call

	shown  []all.Entry
	shownK string
	counts map[string]int
	countK bool
}

// galleryView holds the reactive signals and timers of one mounted gallery window.
type galleryView struct {
	g *gallery

	query     *ui.Signal[string]
	category  *ui.Signal[string]
	accent    *ui.Signal[int]
	variant   *ui.Signal[int]
	size      *ui.Signal[float64]
	basesOnly *ui.Signal[bool]
	selName   *ui.Signal[string]
	active    *ui.Signal[bool]
	dialog    *ui.Signal[bool]
	copied    *ui.Signal[string]

	stageHovered *ui.Signal[bool]
	demoOn       *ui.Signal[bool]
	pulse        *ui.Signal[string]
	tourTick     *ui.Signal[int]

	inView map[int]bool

	cancelDemo  func()
	cancelPulse func()
	cancelTour  func()
}

// newGallery starts on base icons only: about two icons in three are badged or slashed versions of a base, which would fill the first screen with one object five times over. Each base lists its versions in the details, and a search looks through all of them.
func newGallery() *gallery {
	return &gallery{basesOnly: true, tourAt: -1, tour: map[string]time.Time{}}
}

// basesShown reports whether the grid leaves out the versions: with the switch on and no search, as a search for a version must find it.
func (g *gallery) basesShown() bool {
	return g.basesOnly && strings.TrimSpace(g.query) == ""
}

// filtered returns the icons the search, the category and the base-only switch leave.
func (g *gallery) filtered() []all.Entry {
	return g.filteredFor(g.query, g.category, g.basesOnly)
}

func (g *gallery) filteredFor(query, category string, basesOnly bool) []all.Entry {
	q := strings.ToLower(strings.TrimSpace(query))
	bases := basesOnly && q == ""
	key := fmt.Sprintf("%s\x00%s\x00%v", q, category, bases)
	if g.shown != nil && key == g.shownK {
		return g.shown
	}
	g.shown = g.shown[:0]
	for _, e := range all.Entries {
		if category != "" && e.Category != category {
			continue
		}
		if bases && e.Name != e.Base {
			continue
		}
		if q == "" || strings.Contains(e.Name, q) || strings.Contains(strings.ToLower(e.GoName), q) || strings.Contains(e.Zh, q) {
			g.shown = append(g.shown, e)
		}
	}
	g.shownK = key
	return g.shown
}

// categoryCounts counts the icons of each category, all of them under "".
func (g *gallery) categoryCounts(bases bool) map[string]int {
	if g.counts != nil && g.countK == bases {
		return g.counts
	}
	g.counts = map[string]int{}
	for _, e := range all.Entries {
		if bases && e.Name != e.Base {
			continue
		}
		g.counts[e.Category]++
		g.counts[""]++
	}
	g.countK = bases
	return g.counts
}

func (g *gallery) entryByName(name string) (all.Entry, bool) {
	for _, e := range all.Entries {
		if e.Name == name {
			return e, true
		}
	}
	return all.Entry{}, false
}

// The preview's loop: at rest, then the hover pose from demoIn to demoOut, then back, every demoPeriod. kubai.Motion takes 460 ms each way, so each pose holds a moment.
const (
	demoIn     = 700 * time.Millisecond
	demoOut    = 1900 * time.Millisecond
	demoPeriod = 2800 * time.Millisecond
	pulseFor   = 1100 * time.Millisecond // how long a just-chosen icon holds its hover pose in the grid
)

// The grid's tour: every tourStep the next icon in view plays its hover for tourHold, left to right and row by row, so that the page moves before anyone hovers it, two or three icons at a time rather than all of them.
const (
	tourStep = 500 * time.Millisecond
	tourHold = 1200 * time.Millisecond
)

func (v *galleryView) choose(name string) {
	if name == v.selName.Peek() {
		return
	}
	v.g.selName, v.g.active = name, false
	v.selName.Set(name)
	v.active.Set(false)
}

func (v *galleryView) copy(c *ui.Context, s string) {
	c.Clipboard().SetText(s)
	v.g.copied = s
	v.copied.Set(s)
}

func (g *gallery) view() {
	c := ui.Current()
	size := g.size
	if size <= 0 {
		size = 32
	}
	v := &galleryView{
		g:            g,
		query:        ui.NewSignal(g.query),
		category:     ui.NewSignal(g.category),
		accent:       ui.NewSignal(g.accent),
		variant:      ui.NewSignal(g.variant),
		size:         ui.NewSignal(size),
		basesOnly:    ui.NewSignal(g.basesOnly),
		selName:      ui.NewSignal(g.selName),
		active:       ui.NewSignal(g.active),
		dialog:       ui.NewSignal(false),
		copied:       ui.NewSignal(g.copied),
		stageHovered: ui.NewSignal(false),
		demoOn:       ui.NewSignal(false),
		pulse:        ui.NewSignal(g.pulse),
		tourTick:     ui.NewSignal(0),
		inView:       map[int]bool{},
	}
	ui.Watch(v.query.Get, func(val, _ string) { g.query = val })
	ui.Watch(v.category.Get, func(val, _ string) { g.category = val })
	ui.Watch(v.accent.Get, func(val, _ int) { g.accent = val })
	ui.Watch(v.variant.Get, func(val, _ int) { g.variant = val })
	ui.Watch(v.size.Get, func(val, _ float64) { g.size = val })
	ui.Watch(v.basesOnly.Get, func(val, _ bool) { g.basesOnly = val })
	ui.Watch(v.active.Get, func(val, _ bool) { g.active = val })

	entries := ui.NewMemoFunc(func() []all.Entry {
		return slices.Clone(g.filteredFor(v.query.Get(), v.category.Get(), v.basesOnly.Get()))
	}, func(a, b []all.Entry) bool {
		if len(a) != len(b) {
			return false
		}
		for i := range a {
			if a[i].Name != b[i].Name {
				return false
			}
		}
		return true
	})

	winSize := c.Size()
	compact := ui.NewMemo(func() bool { return winSize.Get().Width < compactWidth })
	roomy := ui.NewMemo(func() bool { return winSize.Get().Width >= roomyWidth })

	firstSel := true
	ui.Watch(v.selName.Get, func(name, prev string) {
		g.selName = name
		if firstSel {
			firstSel = false
			return
		}
		if name == prev {
			return
		}
		g.active = false
		v.active.Set(false)
		if compact.Peek() && name != "" {
			v.dialog.Set(true)
		}
		v.startPulse(c, name)
	})

	type demoKey struct {
		name    string
		hovered bool
		reduce  bool
	}
	ui.Watch(func() demoKey {
		return demoKey{v.selName.Get(), v.stageHovered.Get(), c.Preferences().ReduceMotion}
	}, func(_, _ demoKey) {
		v.startDemoLoop(c)
	})
	ui.Watch(func() bool { return c.Preferences().ReduceMotion }, func(_, _ bool) {
		v.startTour(c, entries.Peek)
	})
	ui.OnCleanup(func() {
		if v.cancelDemo != nil {
			v.cancelDemo()
		}
		if v.cancelPulse != nil {
			v.cancelPulse()
		}
		if v.cancelTour != nil {
			v.cancelTour()
		}
	})

	ui.Column().Style(style.Size(style.Fill), style.Background(style.Palette.Background)).Children(func() {
		g.header(v, compact, roomy)
		ui.Row().Style(style.Grow(1), style.MinHeight(0), style.Align(style.Stretch)).Children(func() {
			ui.Show(func() bool { return !compact.Get() }, func() {
				g.sidebar(v)
			})
			ui.Column().Style(style.Grow(1), style.MinWidth(0), style.MinHeight(0)).Children(func() {
				g.toolbar(v, compact)
				g.gridView(v, entries)
			})
			ui.Show(func() bool { return !compact.Get() }, func() {
				ui.Column().Style(
					style.Width(340),
					style.NoShrink(true),
					style.MinHeight(0),
					style.BorderWidth(0, 0, 0, 1),
					style.BorderColor(style.Palette.Border),
					style.Background(style.Palette.Surface),
				).Children(func() {
					g.detail(v)
				})
			})
		})
		ui.Show(compact.Get, func() {
			g.linksBar(v)
		})
		g.footer(v, entries)
	})

	ui.Dialog(v.dialog, func(panel ui.Element) {
		panel.Style(style.Width(min(winSize.Peek().Width-32, 420)))
		g.detail(v)
	})
}
