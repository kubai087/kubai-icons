# kubai-icons-react-native

## 0.43.1

### Patch Changes

- Redraw the tab between the two pieces of the layered `puzzle` icon and its variants, so that its neck stays open. ([#469](https://github.com/kubai087/kubai-icons/pull/469))
- Updated dependencies:
  - kubai-icons@0.43.1

## 0.43.0

### Minor Changes

- Add 6 layered file icons that name their format, to go with `file-pdf`: `file-doc`, `file-xls`, `file-ppt`, `file-md`, `file-txt` and `file-ofd`. The tag on `file-pdf` is now near-white, like theirs. ([#465](https://github.com/kubai087/kubai-icons/pull/465))
- Add 15 layered language badges, each a speech bubble with a letter or character of the language's own script: `language-ar`, `language-de`, `language-en`, `language-es`, `language-fr`, `language-it`, `language-ja`, `language-ko`, `language-pt`, `language-ru`, `language-th`, `language-tr`, `language-vi`, `language-zh-hans` and `language-zh-hant`. ([#465](https://github.com/kubai087/kubai-icons/pull/465))
- Add `text-split-2`, `text-split-3` and `text-split-4`, which show text split into two, three or four lines, for a button that steps through ways of splitting text. ([#465](https://github.com/kubai087/kubai-icons/pull/465))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.43.0

## 0.42.1

### Patch Changes

- Give 40 line icons and 39 two-tone icons fuller bodies. Stroke and gaps stay the same and the outer size hardly changes; handles, cases, cups and barrels that were drawn as thin rods or flat bars now fill their frame. Among them are `hammer`, `wrench`, `paintbrush`, `key`, `briefcase`, `video`, `printer`, `trophy` and `hourglass`. `flame` is redrawn wider, with a tall and a short tongue, in both styles. ([#455](https://github.com/kubai087/kubai-icons/pull/455))
- Updated dependencies:
  - kubai-icons@0.42.1

## 0.42.0

### Minor Changes

- Line icons that turn a device between portrait and landscape and keep it there: `OrientationToggle`, `PhoneOrientationToggle`, `TabletOrientationToggle` and `FrameOrientationToggle` in `line/toggles`. The idea comes from the motion submitted in [#421](https://github.com/kubai087/kubai-icons/issues/421) and [#422](https://github.com/kubai087/kubai-icons/issues/422). ([#451](https://github.com/kubai087/kubai-icons/pull/451), thanks [@AprDeci](https://github.com/AprDeci))
- Line icons with two states: `line/toggles` has 134 icons that turn from one state into the other when `active` changes or they are clicked, such as `HeartToggle`, `MicToggle`, `LockToggle` and `PlayToggle`. Each change follows the object: a door, a folder, a book, an envelope and a lock open in depth, a slash is drawn on or wiped off with the gap beside it, an arrow goes where it points and comes back as the other one, and an outline grows or draws back along its own line to make room for a badge. Hovering a toggle only stirs it; the state changes on a click. A click never makes the picture jump: what is left of a hover motion dies away on top of the change, and a change clicked again goes back from where it is. A mark moves in a way that suits it while it fills: the heart beats, the star spins, the bookmark's ribbon hangs down and the pin is pressed in. `CopyToggle`, `DownloadToggle` and the others that report a finished action go back by themselves, and those for navigation stay chosen when they are clicked again. `createIcon` takes `onActiveChange`, which reports a click that turned the icon. Toggles have an entry of their own, so ordinary icons stay the same size. ([#451](https://github.com/kubai087/kubai-icons/pull/451))
  
  The native packages have them too, with the same motion. Each passes the state the way it does elsewhere: `active` in React Native, `isOn` in SwiftUI, `selected` in Flutter, `Player::select` in Rust, `active` in NSH, and `Active` in MyGo and NSGo.

### Patch Changes

- The line `bookmark` no longer squashes its top edge on hover: the ribbon draws up and hangs down again with its top edge in place, at the same stroke width. ([#451](https://github.com/kubai087/kubai-icons/pull/451))
- In the fill variant, search icons, keys and scissors keep their lenses, bows and finger rings open, so they read as what they are. ([#451](https://github.com/kubai087/kubai-icons/pull/451))
- Redraw the line icon `shapes` larger, and `shapes-ai` with it: the square and circle grow by a quarter and the gaps between the three shapes are even. They used to be so small that they nearly closed at heavier strokes. ([#451](https://github.com/kubai087/kubai-icons/pull/451))
- In the `solid-tint` variant, the round user icons with a badge (`user-round-check`, `user-round-plus` and six others) no longer show a light circle below the ring. ([#451](https://github.com/kubai087/kubai-icons/pull/451))
- Updated dependencies:
  - kubai-icons@0.42.0

## 0.41.1

### Patch Changes

- Clicking an icon in Chromium browsers no longer draws a focus ring around it, and Tab no longer stops at an icon that has no `tabindex`. An icon with a `tabindex` still takes focus, plays its motion on keyboard focus and shows the ring. ([#444](https://github.com/kubai087/kubai-icons/pull/444))
- Updated dependencies:
  - kubai-icons@0.41.1

## 0.41.0

### Minor Changes

- Add 17 icons for the internet of things and smart homes in all three styles: `iot`, `iot-device`, `smart-home`, `iot-cloud`, `iot-module`, `motion-sensor`, `door-sensor`, `water-leak-sensor`, `gas-detector`, `air-quality-monitor`, `smart-hub`, `control-panel`, `smart-plug`, `humidifier`, `robot-mower`, `pet-feeder` and `electricity-meter`. 23 devices that lacked a style now have all three: 18 two-tone and 11 line icons. ([#429](https://github.com/kubai087/kubai-icons/pull/429))
  
  Add 36 icons for the back office of an IoT platform, also in all three styles: `device-provisioning`, `device-pairing`, `device-group`, `sub-device`, `device-shadow`, `digital-twin`, `thing-model`, `device-key`, `device-simulator`, `device-map`, `firmware`, `firmware-update`, `telemetry`, `command-downlink`, `time-series`, `threshold`, `payload`, `data-forwarding`, `message-broker`, `message-queue`, `message-topic`, `protocol-adapter`, `api-gateway`, `rule-engine`, `condition-branch`, `scene-automation`, `scheduled-task`, `remote-debug`, `remote-config`, `version-rollback`, `geofence`, `energy-analysis`, `edge-computing`, `multi-tenant`, `data-screen` and `event-log`.
  
  Add 17 more devices for homes, buildings and gardens in all three styles: `hygrometer`, `smart-knob`, `video-intercom`, `dehumidifier`, `water-heater`, `water-purifier`, `range-hood`, `rice-cooker`, `air-fryer`, `light-strip`, `pet-fountain`, `water-meter`, `smart-valve`, `circuit-breaker`, `sprinkler`, `soil-sensor` and `weather-station`.
  
  Add 24 more icons for running an IoT platform in all three styles: `device-online`, `device-offline`, `device-restart`, `factory-reset`, `device-inspection`, `maintenance-plan`, `device-calibration`, `device-diagnosis`, `alarm-rule`, `alarm-log`, `work-order`, `approval`, `data-collection`, `point-table`, `serial-port`, `fieldbus`, `mesh-network`, `driver-manager`, `product-management`, `role-permission`, `allowlist`, `canary-release`, `data-usage` and `scada-screen`.

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.41.0

## 0.40.0

### Minor Changes

- Add two line icons, `rotate-to-landscape` and `rotate-to-portrait`: a phone, the outline of where it will lie, and the way it turns. On hover the phone turns a quarter about a fixed point, rests and turns back. Submitted by @AprDeci. ([#424](https://github.com/kubai087/kubai-icons/pull/424))

### Patch Changes

- Move the badges of the line folders down to the folder's own corner, clear of the line inside it: `folder-plus`, `folder-minus`, `folder-check`, `folder-x`, `folder-search`, `folder-lock`, `folder-up`, `folder-down`, `folder-symlink`, `folder-input` and `folder-output`. The position comes from an icon submitted by @AprDeci. ([#424](https://github.com/kubai087/kubai-icons/pull/424))
- Updated dependencies:
  - kubai-icons@0.40.0

## 0.39.1

### Patch Changes

- Fix `npx kubai-icons-style sharp` stopping with "is not drawn alike at any two strokes" when a project uses `cloud-sun-rain`, `cloud-upload`, `folder-output`, `server-crash` or `landmark-ai`. If the style engine ever fails to draw an icon, the command now keeps that icon round, names it and draws the others. ([#412](https://github.com/kubai087/kubai-icons/pull/412))
  
  In sharp shapes, line ends beside another part keep an even distance as the stroke gets wider, which changes about 30 icons slightly, most of them only at stroke 3. The lightning badge of `server-crash`, `database-zap` and `plug-zap` has its side points cut flat, so it no longer touches the server. The round icons are unchanged. Style engine 0.2.2.
- Updated dependencies:
  - kubai-icons@0.39.1

## 0.39.0

### Minor Changes

- React Native line icons can be drawn from round to sharp: `npx kubai-icons-style` now redraws the icons a project imports from `kubai-icons-react-native/line`. ([#411](https://github.com/kubai087/kubai-icons/pull/411))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.39.0

## 0.38.0

### Minor Changes

- Add the layered icons, at `kubai-icons-react-native/layered`. Their shadow and edge light are drawn as paths instead of SVG filters, which are slow on Android. ([#405](https://github.com/kubai087/kubai-icons/pull/405))

### Patch Changes

- Require NSGo v0.8.0 in the NSGo module. `View` now takes theme colors such as `core.ColorAccent` in every color option and follows them as the theme changes. `SVG` takes literal colors only, so pass a theme color through `cx.ResolveColor` first. The npm packages themselves are unchanged. ([#404](https://github.com/kubai087/kubai-icons/pull/404), thanks [@oneo-me](https://github.com/oneo-me))
- Updated dependencies:
  - kubai-icons@0.38.0

## 0.37.0

### Minor Changes

- Add `kubai-icons-react-native`, a package for React Native and Expo with the two-tone and line icons and their motion, drawn with `react-native-svg`. ([#397](https://github.com/kubai087/kubai-icons/pull/397))

### Patch Changes

- End a repeating line motion, such as `wifi`, after the cycle it is let go in. On a slow page it could miss the end and play whole cycles more. ([#397](https://github.com/kubai087/kubai-icons/pull/397))
- Fix a faint light seam between the slash and the object in the 53 line icons with a slash, such as `bell-off`. It showed most in the `fill` variant. The gap on the other side of the slash keeps its width. ([#398](https://github.com/kubai087/kubai-icons/pull/398))
  
  In the line and two-tone styles both ends of the slash now come clear out of the object. `headphones-off` has slightly shorter ear cups for it, and `flask-off` loses a stray scrap in the `fill` variant.
- Updated dependencies:
  - kubai-icons@0.37.0
