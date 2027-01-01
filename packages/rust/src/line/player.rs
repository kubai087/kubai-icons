use super::film::{Film, Moment};
use super::{Look, Paint};

/// The motion of one icon on screen. Times are milliseconds on any clock that
/// does not go back.
///
/// A motion plays once from the moment the icon is hovered and is not cut
/// short when it no longer is. A looping one repeats while it is, and stops at
/// the end of a cycle.
///
/// An icon with two states changes from one to the other when it is turned on
/// or off. Turned back before that looks finished, it goes back the way it
/// came. What is left of a hover motion dies away under the change.
#[derive(Debug, Clone, Copy, Default)]
pub struct Player {
    hovered: bool,
    started: Option<f64>,
    /// How far in a looping motion ends, once it is asked to.
    stop: Option<f64>,
    selected: bool,
    change: Option<Change>,
}

/// A change between two states.
#[derive(Debug, Clone, Copy)]
struct Change {
    /// The state it came from.
    from: bool,
    born: f64,
    /// Where it stood at `since`, and how fast it ran.
    since: f64,
    at: f64,
    speed: f64,
    /// Whether it goes back.
    back: bool,
    /// How far into its hover motion the old state was.
    cut: Option<f64>,
}

/// Where a change stands, how fast it runs and when it ended, if it has.
struct Run {
    at: f64,
    speed: f64,
    ended: Option<f64>,
}

impl Change {
    /// Taken back, it slows down, turns round and hurries past the part where
    /// little moves.
    fn run(&self, film: &Film, now: f64) -> Run {
        let ms = (now - self.since).max(0.0);
        let length = film.length;
        if !self.back && self.speed == 1.0 {
            let at = self.at + ms;
            return Run {
                at: at.min(length),
                speed: 1.0,
                ended: (at >= length).then_some(self.since + length - self.at),
            };
        }
        let (mut at, mut speed) = (self.at, self.speed);
        let mut t = 0.0;
        while t < ms {
            let step = (ms - t).min(4.0);
            let goal = if self.back {
                -(at / 300.0).clamp(1.0, 2.2)
            } else {
                1.0
            };
            speed = goal + (speed - goal) * (-step / 30.0).exp();
            at = (at + speed * step).min(length);
            t += step;
            if (!self.back && at >= length) || (self.back && at <= 0.0) {
                let ended = Some(self.since + t);
                return Run { at, speed, ended };
            }
        }
        Run {
            at: at.max(0.0),
            speed,
            ended: None,
        }
    }
}

impl Player {
    /// Turns the hover on or off at `now`.
    pub fn hover(&mut self, look: Look<'_>, hovered: bool, now: f64) {
        *self = self.settled(look, now);
        if hovered == self.hovered {
            return;
        }
        self.hovered = hovered;
        if self.change.is_some() {
            return;
        }
        let look = look.state(self.selected);
        let running = self.position(look, now);
        match (hovered, look.loops()) {
            // A loop still finishing its cycle carries on.
            (true, true) if running.is_some() => self.stop = None,
            (true, _) => {
                self.started = Some(now);
                self.stop = None;
            }
            (false, true) => {
                self.stop = running.map(|at| (at.max(1.0) / look.span()).ceil() * look.span());
            }
            (false, false) => {}
        }
    }

    /// Turns an icon that [has two states](super::Icon::toggles) on or off at
    /// `now`. Others stay as they are.
    pub fn select(&mut self, look: Look<'_>, selected: bool, now: f64) {
        *self = self.settled(look, now);
        if look.toggle.is_none() || selected == self.selected {
            return;
        }
        let from = std::mem::replace(&mut self.selected, selected);
        if let Some((change, film)) = self.changing(look) {
            let Run { at, speed, .. } = change.run(film, now);
            if change.back || at < film.calm {
                self.change = Some(Change {
                    since: now,
                    at,
                    speed,
                    back: !change.back,
                    ..change
                });
                return;
            }
        }
        // A change that is under way leaves no hover motion to go on.
        let hover = Player {
            selected: from,
            ..*self
        };
        self.change = Some(Change {
            from,
            born: now,
            since: now,
            at: 0.0,
            speed: 1.0,
            back: false,
            cut: hover.position(look, now),
        });
        self.started = None;
        self.stop = None;
    }

    /// Puts the icon at rest at once. An icon with two states stays on or off
    /// as it is: to change that at once too, call [`Player::select`] first.
    pub fn reset(&mut self) {
        *self = Player {
            selected: self.selected,
            ..Player::default()
        };
    }

    /// How far into its hover motion the icon is, or `None` when none plays, as
    /// at rest and while the icon changes between two states.
    pub fn position(&self, look: Look<'_>, now: f64) -> Option<f64> {
        let player = self.settled(look, now);
        if player.change.is_some() {
            return None;
        }
        let look = look.state(player.selected);
        let at = (now - player.started?).max(0.0);
        let end = if look.loops() {
            player.stop
        } else {
            Some(look.span())
        };
        (look.span() > 0.0 && end.is_none_or(|end| at < end)).then_some(at)
    }

    /// The frame at `now`, and whether another one follows it.
    pub fn frame(&self, look: Look<'_>, now: f64, paint: &Paint) -> (String, bool) {
        let player = self.settled(look, now);
        if let Some((change, film)) = player.changing(look) {
            let moment = Moment {
                from: change.from,
                at: change.run(film, now).at,
                age: (now - change.born).max(0.0),
                cut: change.cut,
            };
            return (look.changing(moment, paint), true);
        }
        let shown = look.state(player.selected);
        match player.position(look, now) {
            Some(at) => (shown.svg_at(at, paint), true),
            None => (shown.svg(paint), false),
        }
    }

    /// The change under way and its film.
    fn changing<'a>(&self, look: Look<'a>) -> Option<(Change, &'a Film)> {
        let (change, (toggle, variant)) = (self.change?, look.toggle?);
        Some((change, toggle.film(change.from, variant, look.width)))
    }

    /// The player at `now`, without a change that has run its course by then.
    fn settled(mut self, look: Look<'_>, now: f64) -> Player {
        let Some((change, film)) = self.changing(look) else {
            self.change = None;
            return self;
        };
        if let Some(ended) = change.run(film, now).ended {
            self.change = None;
            if !change.back && film.plays_on() {
                self.started = Some(ended);
                self.stop = Some(look.state(self.selected).span());
            }
        }
        self
    }
}
