# Search words

People search for an icon by its appearance, by its meaning and by the task they want to
complete. Every icon therefore needs words for each of these. They are kept in these files:

- `icons/keywords.json`: what one icon shows, looks like, is, means and does, in English, and its
  Chinese names.
- `icons/keywords.zh.json`: the same groups of words in Chinese. The English and Chinese pages
  search both files.
- `icons/scenes.json`: what people set out to do, and the icons that serve each purpose.
- `site/src/i18n/<lang>/keywords.json`: the English words of the first and third file in each of the
  other 14 languages.

Write the words before you draw, and use them to choose the object and the name. They also show
whether the icon is needed: an icon without a scene may be unnecessary, and an icon whose scene
is already led by another may duplicate it.

## The six sides of an icon

Ask one question for each side. Three or four entries a side are enough.

| Side | Question | Example: `bookmark` |
| --- | --- | --- |
| `looks` | What does the picture show, to someone who does not know what it is for? | ribbon with a notched bottom |
| `shape` | How would someone who does not recognize the object describe it? | tall, rectangle, pointed |
| `object` | What else is this thing called? | ribbon, page marker |
| `meaning` | What does it stand for in an interface? | favorite, saved, reading list |
| `action` | What does a user do with it, or which command does it label? | save, mark page, collect |
| `zh` | What is it called in Chinese, and what would a Chinese reader type? | 书签, 收藏, 稍后阅读 |

- `looks`: one or two short phrases in English and two or three in Chinese that describe only what
  is visible: the outline, what is inside it, how many there are and where ("person in a circle",
  圆圈里有一个张开双臂的小人). Leave out the purpose. Look at the finished drawing while you write, vary
  the wording between the phrases (圆圈 and 圆形, 方框 and 方形), and make sure that similar icons
  can be told apart. No two icons may have the same Chinese phrases.
- `shape`: silhouettes and lines (`circle`, `arc`, `diagonal`, `dots`), not objects.
- `object`: include the names used in other countries and trades (`torch` and `flashlight`).
- `meaning`: include the word for the state the icon shows (`unread`, `offline`, `overdue`) and,
  for a mark such as a check or a cross, every meaning it has in practice (done, correct, yes).
- `action`: verbs, as they would stand on a button (`turn off sound`, not `silence of sound`).
- `zh`: the first word is the icon's Chinese name. No two icons may share it. Then add the spoken
  words: 置顶 as well as 固定, 扫一扫 as well as 二维码.

### Chinese

`icons/keywords.zh.json` has an entry for every icon with `looks`, `shape`, `object`, `meaning` and
`action`. Write the words a Chinese user would type for this icon rather than a literal translation,
and merge English words that become the same word in Chinese. Keep a name in Latin letters only where
Chinese does (USB, Wi-Fi). `shape` uses the same Chinese word for a shape on every icon.

### Other languages

`site/src/i18n/<lang>/keywords.json` gives one translation for each English phrase, whichever icon or
scene it belongs to. Write what a user would type in that language, in lower case unless the language
capitalizes the word. Where a phrase has another sense on one icon, add an entry for that icon beside
the common one:

```json
"play": "reproducir",
"piano/play": "tocar"
```

Reuse an English phrase that exists before you write a new one: it is already translated.

## Scenes

A scene is a purpose in the user's own words: "save for later", "recurring payment", 稍后再看.
Such phrases do not describe a single icon, so a scene records them once and lists the icons
that serve the purpose:

```json
"save-for-later": {
  "en": ["save for later", "read later", "watch later"],
  "zh": ["稍后再看", "以后再说"],
  "icons": ["bookmark", "clock", "archive"]
}
```

- The first icon is the best answer and is shown first. Order the others by how well they fit.
- Phrases are what people type: two to four words in English, in lower case, and two to six
  characters in Chinese. A phrase belongs to one scene only.
- Keep a scene to about eight icons. When it grows past that, it holds two purposes; split it.
- Add an icon to a scene that exists before you make a new scene. A new scene needs a purpose the
  others do not cover, not a new word for the same one.

To find an icon's scenes, go through these in turn:

1. **The situation.** What has just happened, and what does the user need to do next?
   (The battery is low: charge the phone.)
2. **The opposite.** What would undo it? An icon for hiding something also belongs where things
   are shown.
3. **The metaphor.** What is the object associated with? A turtle stands for low speed, a crown for
   membership, a bookmark for a saved position.
4. **The place.** On which screens does it appear: sign-in, checkout, player, editor, settings?
5. **The trade.** Is there a field that uses it in its own sense? (`container` in software and in
   freight.)

## Adding an icon

1. Look at what is there already. Describe the idea in a few words, in English and Chinese:

   ```bash
   node tools/keywords.mjs parcel-locker package pickup 快递柜 取件
   ```

   It lists the scenes that may suit the icon and the icons nearest to it. If one of them already
   says the same thing, add the words there instead of drawing another.
2. Add the entry to `icons/keywords.json`, and its Chinese words to `icons/keywords.zh.json`. Write
   `looks` last, from the finished drawing.
3. Put the icon in at least one scene in `icons/scenes.json`.
4. Translate the new phrases in `site/src/i18n/<lang>/keywords.json`. `node tools/keywords.mjs` lists
   the ones that are missing.
5. Run `node tools/keywords.mjs` to check every entry, and the command above once more with the
   icon's name to see it beside its neighbours.

This applies to every icon that is its own object, in all three styles. Badged, slashed and framed
versions use the words of the icon they are made from. An icon two styles share has one entry.
CI rejects an icon without an entry, and a new icon without a scene.
