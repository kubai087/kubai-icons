---
"kubai-icons": minor
"kubai-icons-react": minor
"kubai-icons-vue": minor
"kubai-icons-svelte": minor
"kubai-icons-solid": minor
"kubai-icons-react-native": minor
---

Line icons with two states: `line/toggles` has 134 icons that turn from one state into the other when `active` changes or they are clicked, such as `HeartToggle`, `MicToggle`, `LockToggle` and `PlayToggle`. Each change follows the object: a door, a folder, a book, an envelope and a lock open in depth, a slash is drawn on or wiped off with the gap beside it, an arrow goes where it points and comes back as the other one, and an outline grows or draws back along its own line to make room for a badge. Hovering a toggle only stirs it; the state changes on a click. A click never makes the picture jump: what is left of a hover motion dies away on top of the change, and a change clicked again goes back from where it is. A mark moves in a way that suits it while it fills: the heart beats, the star spins, the bookmark's ribbon hangs down and the pin is pressed in. `CopyToggle`, `DownloadToggle` and the others that report a finished action go back by themselves, and those for navigation stay chosen when they are clicked again. `createIcon` takes `onActiveChange`, which reports a click that turned the icon. Toggles have an entry of their own, so ordinary icons stay the same size.

The native packages have them too, with the same motion. Each passes the state the way it does elsewhere: `active` in React Native, `isOn` in SwiftUI, `selected` in Flutter, `Player::select` in Rust, `active` in NSH, and `Active` in MyGo and NSGo.
