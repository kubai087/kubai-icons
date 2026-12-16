package kubai

import "github.com/nsgo-dev/nsgo/core"

// Pose returns the icon at hover progress v and toggle progress a in the default colours, parsed.
func (ic *Icon) Pose(v, a float64, out bool) *core.SVG {
	return ic.frame(ic.paint(Options{}), v, a, out)
}

// Markup returns the SVG document of the pose.
func (ic *Icon) Markup(v float64) string {
	return ic.markup(ic.paint(Options{}), v, 0, false)
}
