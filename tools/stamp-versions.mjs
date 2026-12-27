#!/usr/bin/env node
// Records the icons a release adds, and gives the Flutter package its version. Runs after `changeset version` has raised the package
// version: every base icon not yet listed in icons/versions.json, and every two-tone and line
// icon not yet in its style's file beside it, is listed under the new version, so the site can mark it as new and say which version it needs.
//
//   node tools/stamp-versions.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadIcons, releases, root, sinceMap, styleReleases } from './registry.mjs';

const version = JSON.parse(fs.readFileSync(path.join(root, 'packages/core/package.json'), 'utf8')).version;
const { bases } = await loadIcons({ composites: false });
const namesIn = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));

function stamp(label, file, from, names) {
  const since = sinceMap(from);
  const added = names.filter((n) => !since.has(n));
  if (!added.length) return console.log(`No new ${label} icons to record.`);
  from[version] = [...new Set([...(from[version] || []), ...added])].sort();
  fs.writeFileSync(path.join(root, 'icons', file), JSON.stringify(from, null, 2) + '\n');
  console.log(`Recorded ${added.length} ${label} icons as added in ${version}: ${added.join(', ')}`);
}
stamp('layered', 'versions.json', releases, bases.map((ic) => ic.name));
stamp('two-tone', 'versions-duotone.json', styleReleases.duotone, namesIn('icons-duotone'));
stamp('line', 'versions-line.json', styleReleases.line, namesIn('icons-line'));

// The Flutter package goes by the version of the npm packages.
const pubspec = path.join(root, 'packages/flutter/pubspec.yaml');
fs.writeFileSync(pubspec, fs.readFileSync(pubspec, 'utf8').replace(/^version: .*$/m, `version: ${version}`));
