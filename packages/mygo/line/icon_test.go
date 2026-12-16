package line

import (
	"bytes"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/internal/flat"
	"testing"
	"time"
)

func TestCatalog(t *testing.T) {
	if len(catalog) != Count {
		t.Fatal(len(catalog))
	}
	seen := map[string]bool{}
	for _, get := range catalog {
		ic := get()
		if seen[ic.Name()] || get() != ic {
			t.Fatal(ic.Name())
		}
		seen[ic.Name()] = true
		for _, fill := range []bool{false, true} {
			if ic.SVG(Options{Fill: fill}, false) == nil {
				t.Fatal(ic.Name())
			}
			var p flat.Player
			now := time.Unix(0, 0)
			for j, on := range []bool{true, false, true} {
				p.Set(ic, fill, on, false, now)
				now = now.Add(175 * time.Millisecond)
				svg, more := p.Frame(now, "#123456", "#abcdef", "#ffffff")
				if j == 0 && !more {
					t.Fatal(ic.Name(), "did not animate")
				}
				if bytes.Contains(svg, []byte("@")) || bytes.Contains(svg, []byte("var(")) {
					t.Fatal(ic.Name(), "unresolved slot")
				}
				if _, err := ui.ParseSVG(svg); err != nil {
					t.Fatal(ic.Name(), err)
				}
			}
		}
	}
}

func TestView(t *testing.T) {
	tt := ui.NewTesterWith(func(c *ui.Context) { Camera().View(c, Options{}) }, 24, 24, ui.TesterOptions{})
	before := tt.Image()
	tt.Move(12, 12)
	tt.Advance(180 * time.Millisecond)
	if bytes.Equal(before.Pix, tt.Image().Pix) {
		t.Fatal("no hover motion")
	}
}
