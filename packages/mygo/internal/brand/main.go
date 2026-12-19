// Command brand draws this repository's logo and its GitHub social preview with MyGo and this package, into .github/assets.
//
//	go run ./internal/brand
//
// The logo is the set's own shapes icon (MIT, like every icon here), not a Kubai mark: the Kubai name and logos are not licensed.
package main

import (
	"image"
	"image/png"
	"log"
	"os"
	"path/filepath"

	"github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

const out = "assets"

func main() {
	write("logo.png", logo())
	write("social-preview.png", preview())
}

// logo is the shapes icon at rest, 512 px square with room for its shadow.
func logo() *image.RGBA {
	const side, size = 256, 200
	return ui.Render(func() {
		ui.Box().Style(style.Width(side), style.Height(side)).Children(func() {
			ui.Box().Style(style.Position(style.Absolute), style.Left((side-size)/2), style.Top((side-size)/2-6), style.Width(size), style.Height(size)).Children(func() {
				kubai.Shapes().View(kubai.Options{Size: size, Still: true})
			})
		})
	}, side, side, 2)
}

// preview is GitHub's 1280×640 social preview: the logo, the name, one line on what it is and a row of icons.
func preview() *image.RGBA {
	const w, h = 640, 320
	row := []*kubai.Icon{kubai.FolderOpen(), kubai.MailOpen(), kubai.Calendar(), kubai.BellCheck(), kubai.LockOpen(), kubai.Rocket(), kubai.Camera(), kubai.Send()}
	return ui.Render(func() {
		ui.Row().Style(style.Width(w), style.Height(h), style.Background(style.Hex("#F4F7FF")), style.Padding(0, 44), style.Gap(36), style.Align(style.Center), style.Justify(style.Center)).Children(func() {
			kubai.Shapes().View(kubai.Options{Size: 132, Still: true})
			ui.Column().Style(style.Gap(10)).Children(func() {
				ui.Text("Kubai Icons for MyGo").Style(style.FontSize(34), style.FontWeight(style.Bold), style.TextColor(style.Hex("#1B2440")))
				ui.Text("2,901 icons that move on hover, for MyGo native UI.").Style(style.FontSize(15), style.TextColor(style.Hex("#56607A")))
				ui.Row().Style(style.Gap(14), style.Padding(14, 0, 0, 0)).Children(func() {
					for _, ic := range row {
						ic.View(kubai.Options{Size: 30, Still: true, SemanticBadge: true})
					}
				})
			})
		})
	}, w, h, 2)
}

func write(name string, img *image.RGBA) {
	f, err := os.Create(filepath.Join(out, name))
	if err != nil {
		log.Fatal(err)
	}
	defer f.Close()
	if err := png.Encode(f, img); err != nil {
		log.Fatal(err)
	}
	log.Printf("%s: %dx%d", name, img.Bounds().Dx(), img.Bounds().Dy())
}
