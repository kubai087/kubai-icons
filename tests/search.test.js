import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { keywordGroups, prepare, searchObjects, togglesFor, withLocalWords } from '../site/src/lib/icons.ts';
import { loadChinese, loadKeywords, loadScenes, scenesByIcon } from '../tools/keywords.mjs';

const icons = [
  { name: 'cart', category: 'commerce', tags: ['shop'] },
  { name: 'folder', category: 'files', tags: ['open'] },
  { name: 'folder-lock', category: 'files', tags: ['open', 'lock'], base: 'folder', badge: 'lock' },
  { name: 'keyboard', category: 'devices', tags: ['type'] },
  { name: 'lock', category: 'security', tags: ['private'] },
];
const keywords = {
  cart: { shape: [], object: [], meaning: [], action: [], local: ['购物车', '收纳盒'] },
  folder: { shape: ['rectangle'], object: ['directory'], meaning: ['storage'], action: ['organize'], local: ['文件夹'] },
  lock: { shape: ['rounded'], object: ['padlock'], meaning: ['security'], action: ['sign in'], local: ['锁'] },
};
const list = prepare(icons, keywords);
const names = (q, cat) => searchObjects(list, q, cat).map((i) => i.name);

describe('icon search', () => {
  it('finds a toggle by its own two icons, not by another that ends in the same one', () => {
    const all = prepare([...icons, { name: 'copy', category: 'files', tags: [] }, { name: 'send', category: 'files', tags: [] }, { name: 'check', category: 'files', tags: ['done'] }], keywords);
    const toggles = [{ name: 'copy', kind: 'done', off: 'copy', on: 'check' }, { name: 'send', kind: 'done', off: 'send', on: 'check' }];
    const found = (q) => togglesFor(toggles, all, q).map((t) => t.name);
    expect(found('copy')).toEqual(['copy']);
    expect(found('done')).toEqual(['copy', 'send']);
    expect(found('')).toEqual(['copy', 'send']);
  });
  it('finds icons by shape, meaning, action and Chinese keywords', () => {
    expect(names('rectangle')).toEqual(['folder']);
    expect(names('security')).toEqual(['lock']);
    expect(names('sign in')).toEqual(['lock']);
    expect(names('文件')).toEqual(['folder']);
  });
  it('matches from the start of a word in keywords', () => {
    expect(names('stor')).toEqual(['folder']);
    expect(names('art')).toEqual([]);
    expect(names('ecurity')).toEqual([]);
  });
  it('still finds a word inside a name', () => {
    expect(names('board')).toEqual(['keyboard']);
  });
  it('accepts plurals', () => {
    expect(names('directories')).toEqual([]);
    expect(names('folders')).toEqual(['folder']);
  });
  it('needs whole words for short parts of a longer query', () => {
    expect(names('sign in')).toEqual(['lock']);
    expect(names('sign i')).toEqual([]);
  });
  it('requires every word and resolves badged versions to the base', () => {
    expect(names('directory lock')).toEqual(['folder']);
    expect(names('storage cart')).toEqual([]);
  });
});

// The words as they are published, over the icons of the line style.
const dir = path.resolve(__dirname, '..', 'icons-line');
const line = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).map(({ name, category, tags, base, badge }) => ({ name, category, tags, base, badge }));
const words = loadKeywords(), scenes = scenesByIcon(loadScenes());
const index = withLocalWords(Object.fromEntries(Object.entries(words).map(([name, w]) => [name, { ...w, ...scenes.get(name) }])), undefined, loadChinese());
const all = prepare(line, index);
const first = (q, count = 3) => searchObjects(all, q).slice(0, count).map((i) => i.name);

describe('scenes', () => {
  it.each([
    ['save for later', 'bookmark'], ['稍后再看', 'bookmark'], ['以后再说', 'bookmark'],
    ['recurring payment', 'repeat'], ['定期付款', 'repeat'], ['自动续费', 'repeat'],
    ['autocorrect', 'spell-check'], ['自动更正', 'spell-check'],
    ['show password', 'eye'], ['hide password', 'eye-closed'], ['隐藏密码', 'eye-closed'],
    ['slow', 'turtle'], ['慢速', 'turtle'],
    ['close', 'x'], ['关闭', 'x'], ['add', 'plus'], ['添加', 'plus'], ['done', 'check'], ['完成', 'check'], ['remove', 'minus'],
  ])('%s finds %s', (query, name) => expect(first(query)).toContain(name));
  it('answers a longer question', () => {
    expect(first('how to save for later')).toContain('bookmark');
    expect(first('怎么隐藏密码')).toContain('eye-closed');
  });
  it('does not match one word out of a longer scene', () => {
    expect(searchObjects(all, 'card').map((i) => i.name)).not.toContain('party-popper');
  });
  it('leaves Chinese phrases out of the other languages', () => {
    const fr = withLocalWords({ x: { shape: [], object: [], meaning: [], action: [], zh: ['叉号'], scene: ['close', '关闭'] } }, { x: ['Croix'] });
    expect(fr.x).toMatchObject({ scene: ['close'], local: ['Croix'] });
  });
});

describe('what the picture shows', () => {
  it.each([
    ['圆形里面有一个小人', 'accessibility'], ['圆圈里有个人', 'accessibility'], ['person in a circle', 'accessibility'],
    ['圆圈里有一个对勾', 'circle-check'], ['方框里有个加号', 'plus-square'], ['两个箭头围成一圈', 'sync'],
    ['三条横线', 'menu'], ['triangle with an exclamation mark', 'triangle-alert'],
  ])('%s finds %s', (query, name) => expect(first(query, 8)).toContain(name));
  it('is found in Chinese by every group of words', () => {
    const { accessibility } = loadChinese();
    for (const group of Object.values(accessibility)) for (const word of group) expect(searchObjects(all, word).map((i) => i.name)).toContain('accessibility');
  });
});

describe('the keywords an icon lists', () => {
  const words = index.accessibility, HAN = /\p{Script=Han}/u;
  it('are all Chinese on Chinese pages', () => {
    const groups = keywordGroups(words, 'zh');
    expect(groups.map((g) => g.zh)).toEqual(['名称', '画面', '物体', '形状', '含义', '用途']);
    expect(groups.flatMap((g) => g.words).filter((w) => !HAN.test(w))).toEqual([]);
  });
  it('are English on English pages, with the Chinese ones last', () => {
    const groups = keywordGroups(words, 'en'), last = groups.at(-1);
    expect(groups.slice(0, -1).flatMap((g) => g.words).filter((w) => HAN.test(w))).toEqual([]);
    expect(last.words).toEqual(expect.arrayContaining([...words.zh.looks, ...words.zh.action]));
  });
});
