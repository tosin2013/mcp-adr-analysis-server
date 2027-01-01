import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { compare } from './plan.mjs';

export function publication(metadata, version, integrity) {
  const latest = metadata['dist-tags'].latest;
  const existing = metadata.versions[version];
  if (existing && existing.dist.integrity !== integrity) {
    throw new Error('npm already contains different bytes for this version');
  }
  const tag = version.includes('-beta.')
    ? 'beta'
    : compare(version, latest) < 0
      ? 'previous'
      : 'latest';
  return { tag, exists: Boolean(existing) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, version, file] = process.argv.slice(2);
  const integrity = 'sha512-' + createHash('sha512').update(readFileSync(file)).digest('base64');
  for (let attempt = 0; attempt < 12; attempt++) {
    const response = await fetch('https://registry.npmjs.org/mcp-adr-analysis-server', {
      headers: { 'cache-control': 'no-cache' },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`npm registry returned ${response.status}`);
    const metadata = await response.json();
    const { tag, exists } = publication(metadata, version, integrity);
    if (mode === 'plan') {
      console.log(`tag=${tag}\nexists=${exists}`);
      break;
    }
    if (
      exists &&
      (process.env.ALREADY_PUBLISHED === 'true' ||
        metadata['dist-tags'][process.env.DIST_TAG] === version)
    )
      break;
    if (attempt === 11) throw new Error('npm version or dist-tag not confirmed');
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
}
