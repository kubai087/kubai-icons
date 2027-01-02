import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { colorNamed, readColor } from '../site/src/lib/color-query';
import words from '../site/src/lib/color-words.json';
import { beginsPhrase, prepare, searchObjects, withLocalWords } from '../site/src/lib/icons';
import { LANGUAGES, type Locale } from '../site/src/lib/i18n';
import { SWATCHES } from '../site/src/lib/palette';

const ORANGE = '#F97316', BLUE = '#5393FF', GREEN = '#22C55E';
const data = (file: string) => JSON.parse(fs.readFileSync(path.resolve('site/public/data', file), 'utf8'));
const listIn = (locale: Locale) => {
  const own = locale === 'en' || locale === 'zh';
  const local = data(`keywords/${own ? 'zh' : locale}.json`);
  return prepare(data('index.json').line, own ? withLocalWords(data('keywords.json'), undefined, local) : withLocalWords(data('keywords.json'), local), locale);
};

const orange = { name: 'orange', color: ORANGE };
const value = (hex: string) => ({ name: hex, color: hex, exact: true });

describe('a colour in the search field', () => {
  it('is read once a space follows it', () => {
    expect(readColor('orange', 'en')).toEqual({ text: 'orange' });
    expect(readColor('orange ', 'en')).toEqual({ text: '', found: orange });
    expect(readColor('orange cloud', 'en')).toEqual({ text: 'cloud', found: orange });
    expect(readColor('cloud orange', 'en')).toEqual({ text: 'cloud orange' });
    expect(readColor('cloud orange ', 'en')).toEqual({ text: 'cloud ', found: orange });
    for (const q of ['', ' ', 'blueprint ', '蓝牙 ', '橙子 ', 'ブルートゥース ']) expect(readColor(q, 'en')).toEqual({ text: q });
    expect(readColor('橙色　云', 'zh')).toMatchObject({ text: '云', found: { name: '橙色', color: ORANGE } });
  });
  it.each([
    '#FF5A1F', '#ff5a1f', 'FF5A1F', 'ff5a1f', '＃FF5A1F', '0xFF5A1F', '#FF5A1FCC', 'FF5A1FCC',
    'rgb(255, 90, 31)', 'rgb(255 90 31)', 'RGB(255,90,31)', 'rgb（255，90，31）', 'rgba(255, 90, 31, .5)', 'rgb(255 90 31 / 50%)', 'rgb(100%, 35.3%, 12.2%)', '255, 90, 31', '255,90,31',
  ])('reads the value %s', (q) => {
    expect(readColor(q, 'en').found).toBeUndefined();
    expect(readColor(`${q} `, 'en')).toEqual({ text: '', found: value('#FF5A1F') });
    expect(readColor(`${q} cloud`, 'en').text).toBe('cloud');
  });
  it.each([
    ['#F51', '#FF5511'], ['#F51C', '#FF5511'], ['hsl(120, 100%, 25%)', '#008000'], ['hsl(120deg 100% 25%)', '#008000'], ['hsla(-240, 100, 25, 1)', '#008000'],
    ['hsb(0, 100%, 100%)', '#FF0000'], ['hsv(240 100 50)', '#000080'], ['oklch(1 0 0)', '#FFFFFF'], ['oklch(62.8% 0.2577 29.23)', '#FF0000'],
    ['333333', '#333333'], ['ffcc00', '#FFCC00'], ['FFFFFF', '#FFFFFF'],
  ])('reads %s as %s', (q, hex) => expect(readColor(`${q} `, 'en').found).toEqual(value(hex)));
  it('takes no word or number for a value', () => {
    for (const q of ['facade ', 'FACADE ', 'decade ', '123456 ', '20270103 ', '404 ', 'b2b ', '# ', '#1 ', '300, 90, 31 ', 'rgb(255, 90) ', 'rgb(255, 90, 31']) expect(readColor(q, 'en')).toEqual({ text: q });
  });
  it('may be a name of several words, and keeps its accents', () => {
    expect(readColor('đám mây xanh dương ', 'vi')).toMatchObject({ text: 'đám mây ', found: { color: BLUE } });
    expect(readColor('xanh lá cây ', 'vi')).toMatchObject({ text: '', found: { name: 'xanh lá cây', color: GREEN } });
    expect(readColor('đèn bàn', 'vi')).toEqual({ text: 'đèn bàn' });
  });
  it('leaves alone what icons are known by', () => {
    const list = listIn('en'), known = (q: string) => beginsPhrase(list, q);
    expect(readColor('green transport', 'en', known)).toEqual({ text: 'green transport' });
    expect(readColor('green ', 'en', known).found?.color).toBe(GREEN);
    expect(readColor('green cloud', 'en', known)).toMatchObject({ text: 'cloud', found: { color: GREEN } });
  });
  it('is read from an address', () => {
    expect(colorNamed('orange', 'en')).toEqual(orange);
    expect(colorNamed('#FF5A1F', 'en')).toEqual(value('#FF5A1F'));
    for (const name of ['', 'cloud', 'orange cloud']) expect(colorNamed(name, 'en')).toBeNull();
  });
});

describe.each(LANGUAGES.map((l) => l.code))('colour names in %s', (code) => {
  const own: Record<string, string[]> = (words as Record<string, Record<string, string[]>>)[code];
  it('has every accent, and no name twice', () => {
    expect(Object.keys(own)).toEqual(SWATCHES.map((s) => s.value));
    const all = Object.values(own).flat();
    expect(new Set(all).size).toBe(all.length);
  });
  it('reads each of them', () => {
    for (const [color, list] of Object.entries(own)) for (const name of list) expect(readColor(`${name} `, code)).toMatchObject({ text: '', found: { name, color } });
  });
  it('finds clouds in orange', () => {
    // The words the empty field acts out (search-demo.tsx).
    const list = listIn(code), { orange, cloud } = { en: { orange: 'orange', cloud: 'cloud' }, zh: { orange: '橙色', cloud: '云' } }[code as string] ?? JSON.parse(fs.readFileSync(path.resolve('site/src/i18n', code, 'ui.json'), 'utf8'));
    const read = readColor(`${orange} ${cloud}`, code, (q) => beginsPhrase(list, q));
    expect(read).toEqual({ text: cloud, found: { name: orange, color: ORANGE } });
    expect(searchObjects(list, read.text)[0].name).toBe('cloud');
  });
});
