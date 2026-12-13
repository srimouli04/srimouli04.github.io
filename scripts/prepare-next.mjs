import { cp, mkdir, copyFile, writeFile } from 'node:fs/promises';

// Generated public assets are disposable copies; source images stay in place.
await mkdir('public/legacy', { recursive: true });
await cp('images', 'public/images', { recursive: true });
await copyFile('assets/monogram.svg', 'public/legacy/monogram.svg');
await copyFile('CNAME', 'public/CNAME');
await writeFile('public/.nojekyll', '');
console.log('Prepared image assets, favicon, CNAME, and .nojekyll.');
