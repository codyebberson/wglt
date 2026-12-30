// Copies the in-repo hello world example into ./template so it ships with create-wglt.
// This keeps the starter project in lockstep with the library.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.resolve(packageDir, '../wglt-example-graphics-hello-world');
const templateDir = path.join(packageDir, 'template');

fs.rmSync(templateDir, { recursive: true, force: true });
fs.mkdirSync(templateDir, { recursive: true });

for (const entry of ['index.html', 'README.md', 'tsconfig.json', 'public', 'src']) {
  fs.cpSync(path.join(sourceDir, entry), path.join(templateDir, entry), { recursive: true });
}

// npm strips .gitignore files from published packages, so ship it under another name
fs.writeFileSync(path.join(templateDir, 'gitignore'), 'node_modules\ndist\n.DS_Store\n');

// Remove monorepo-only details from package.json
const pkg = JSON.parse(fs.readFileSync(path.join(sourceDir, 'package.json'), 'utf8'));
pkg.name = 'wglt-hello-world';
pkg.version = '0.0.0';
pkg.scripts.build = 'tsc && vite build';
delete pkg.scripts.clean;
delete pkg.devDependencies.rimraf;
fs.writeFileSync(path.join(templateDir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
