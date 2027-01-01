// The search words of every icon (tools/keywords.mjs).
import { describe, expect, it } from 'vitest';
import { loadIcons } from '../tools/registry.mjs';
import { checkKeywords, checkTranslation, loadChinese, loadKeywords, loadScenes, loadTranslation, nearest, phrasesOf, scenesByIcon, TRANSLATED } from '../tools/keywords.mjs';

const { icons } = await loadIcons();
const keywords = loadKeywords(), chinese = loadChinese(), scenes = loadScenes();
const { bookmark } = keywords;

describe('search words', () => {
  it('cover every icon', () => expect(checkKeywords(icons)).toEqual([]));

  it('are missed when an icon lacks an entry, a side or a scene', () => {
    const fresh = { ...icons[0], name: 'parcel-locker', base: undefined };
    const bare = checkKeywords([...icons, fresh]);
    expect(bare).toContain('parcel-locker: needs an entry in icons/keywords.json');
    expect(bare).toContain('parcel-locker: needs an entry in icons/keywords.zh.json');
    expect(bare).toContain('parcel-locker: a new icon needs at least one scene in icons/scenes.json');
    const { action, ...rest } = bookmark;
    expect(checkKeywords(icons, { keywords: { ...keywords, bookmark: rest } })).toEqual(['icons/keywords.json: "bookmark" needs a non-empty "action" list']);
  });

  it('need the same groups in Chinese, and a picture of their own', () => {
    const wrong = (words) => checkKeywords(icons, { chinese: { ...chinese, bookmark: { ...chinese.bookmark, ...words } } }).join();
    expect(wrong({ meaning: [] })).toBe('icons/keywords.zh.json: "bookmark" needs a non-empty "meaning" list');
    expect(wrong({ action: ['保存', 'save'] })).toMatch(/"action" has words that are not Chinese: save/);
    expect(wrong({ object: ['书签', 'USB'] })).toBe('');
    expect(wrong({ looks: chinese.clock.looks })).toMatch(/looks the same as/);
  });

  it('report a shared name, an unknown icon and a repeated phrase', () => {
    expect(checkKeywords(icons, { keywords: { ...keywords, bookmark: { ...bookmark, zh: keywords.clock.zh } } }).join()).toMatch(/same first "zh" word/);
    const more = checkKeywords(icons, { scenes: { ...scenes, again: { en: ['save for later'], zh: ['再看一次'], icons: ['no-such-icon'] } } }).join();
    expect(more).toMatch(/"no-such-icon", which is not an icon/);
    expect(more).toMatch(/repeats "save for later" from "save-for-later"/);
  });
});

describe('scenes', () => {
  it('keep the icon named first apart', () => {
    const by = scenesByIcon({ later: { en: ['save for later'], zh: ['稍后再看'], icons: ['bookmark', 'clock'] } });
    expect(by.get('bookmark')).toEqual({ lead: ['save for later', '稍后再看'] });
    expect(by.get('clock')).toEqual({ scene: ['save for later', '稍后再看'] });
  });
  it('are suggested from words', () => {
    const near = nearest(['slow', '慢'], { keywords, scenes });
    expect(near.scenes.map(([id]) => id)).toContain('play-slowly');
    expect(near.icons.map(([id]) => id)).toContain('turtle');
  });
});

describe('translated search words', () => {
  const phrases = phrasesOf({ keywords, scenes });
  it.each(TRANSLATED)('%s covers every phrase', (language) => expect(checkTranslation(language, loadTranslation(language), phrases)).toEqual([]));
  it('may differ for one icon that has the phrase', () => {
    const few = phrasesOf({ keywords: { piano: { ...bookmark, looks: [], shape: [], object: [], meaning: [], action: ['play'] } }, scenes: { song: { en: ['play a song'], icons: ['piano'] } } });
    const said = { play: 'spielen', 'play a song': 'ein Lied spielen' };
    expect(checkTranslation('de', { ...said, 'piano/play': 'spielen', 'piano/play a song': 'Lied spielen' }, few)).toEqual([]);
    expect(checkTranslation('de', { ...said, 'drum/play': 'trommeln', stop: 'Stopp', play: '' }, few).join()).toMatch(/"play" \(piano\) needs.*"drum\/play" is not in use.*"stop" is not in use/);
  });
});
