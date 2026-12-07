// Copies the pinned Sveltia CMS browser bundle into public/admin/ so the admin panel is served
// from indiasaathi.com itself rather than a third-party CDN. Runs before `dev` and `build`.
import { copyFileSync, cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// The package's "exports" map hides its files from require.resolve, so read node_modules directly.
const pkgDir = path.join(root, 'node_modules', '@sveltia', 'cms');

const src = path.join(pkgDir, 'dist', 'sveltia-cms.js');
const destDir = path.join(root, 'public', 'admin');
mkdirSync(destDir, { recursive: true });
copyFileSync(src, path.join(destDir, 'sveltia-cms.js'));
// The bundle lazy-loads helpers from ./chunks/ (e.g. fs.js); skip source maps.
cpSync(path.join(pkgDir, 'dist', 'chunks'), path.join(destDir, 'chunks'), {
  recursive: true,
  filter: (f) => !f.endsWith('.map'),
});
console.log('✓ admin panel bundle copied to public/admin/sveltia-cms.js');
