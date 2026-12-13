import { readdir, stat, rename, copyFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Next's trailing-slash export may emit legacy .html routes as directories.
// Flatten only those routes, so GitHub Pages serves the exact historical URL.
for (const year of await readdir('out')) {
  if (!/^\d{4}$/.test(year)) continue;
  for (const slug of await readdir(path.join('out', year))) {
    if (slug.endsWith('.html.html')) {
      await copyFile(path.join('out', year, slug), path.join('out', year, slug.slice(0, -5)));
      continue;
    }
    if (!slug.endsWith('.html')) continue;
    const destination = path.join('out', year, slug);
    if (!(await stat(destination)).isDirectory()) continue;
    const staged = `${destination}.export`;
    await rename(destination, staged);
    await copyFile(path.join(staged, 'index.html'), destination);
  }
}
await copyFile('CNAME', 'out/CNAME');
await writeFile('out/.nojekyll', '');
console.log('Preserved legacy .html article paths; static output is in out/.');
