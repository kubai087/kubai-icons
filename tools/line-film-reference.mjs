// What the films of the line icons with two states draw at some times, for the tests of the native packages
// (Swift, Flutter, Rust, Go) to compare their readers with: { toggle: rows of filmNumbers() }.
//
//   node tools/line-film-reference.mjs <dir>      writes <dir>/line-toggle-reference.json
import fs from 'node:fs';
import path from 'node:path';
import { allFilms, filmNumbers } from './line-film.mjs';

const out = path.resolve(process.argv[2] ?? '.');
fs.mkdirSync(out, { recursive: true });
const all = Object.fromEntries(allFilms().map((t) => [t.name, filmNumbers(t)]));
fs.writeFileSync(path.join(out, 'line-toggle-reference.json'), JSON.stringify(all));
console.log(`${Object.keys(all).length} line icons with two states → ${path.join(out, 'line-toggle-reference.json')}`);
