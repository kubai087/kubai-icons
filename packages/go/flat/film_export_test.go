package flat

// FilmNumbers reads a film of an icon with two states as tools/line-film.mjs writes it in filmNumbers().
func FilmNumbers(d *Icon, variant, geometry, from int, ms float64) []float64 {
	t := d.toggle
	var out []float64
	var item func(i *filmItem, ms float64)
	item = func(i *filmItem, ms float64) {
		m := t.matrix(i.M, ms)
		out = append(out, m[:]...)
		_, n := t.outline(i.D, ms)
		sum := 0.
		for k, v := range n {
			sum += v * float64(k%7+1)
		}
		out = append(out, t.value(i.A, ms), t.value(i.W, ms), t.value(i.X, ms), float64(len(n)), sum)
		for _, mask := range i.Q {
			for k := range mask {
				item(&mask[k], ms)
			}
		}
	}
	for _, v := range t.F[variant][geometry][from].V {
		at := ms
		if v.S == 2 {
			at += 20
		}
		m := t.matrix(v.M, at)
		out = append(append(append(out, float64(v.S)), m[:]...), t.value(v.A, at))
		for k := range v.I {
			item(&v.I[k], at)
		}
	}
	return out
}

// FilmLength is how long the change from a state runs, in ms.
func FilmLength(d *Icon, v Variant, w float64, from bool) float64 { return d.toggle.film(from, v, w).L }
