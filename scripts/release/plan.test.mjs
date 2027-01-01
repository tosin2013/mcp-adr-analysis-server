import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { branch, candidate, prepare } from './plan.mjs';
import { publication } from './npm.mjs';

const config = JSON.parse(
  readFileSync(new URL('../../.github/auto-release.config.json', import.meta.url))
);
const repository = 'owner/project';
const merged = {
  merged: true,
  merged_at: '2026-01-01',
  merge_commit_sha: 'tested',
  labels: [],
  title: 'fix: minor typo',
  base: { ref: 'main' },
  head: { ref: branch, repo: { full_name: repository } },
};
const source = { ...merged, head: { ref: 'fix-typo' } };
const version = '3.0.0';
const pkg = { name: 'mcp-adr-analysis-server', version };
const lock = { version, packages: { '': { version } } };
const plan = (pr, settings = config) =>
  candidate(settings, '2.14.20', pkg, lock, [pr], 'tested', repository);

test('prepares normal, feature and breaking bumps, including scoped conventional commits', () => {
  assert.equal(prepare(config, source), 'patch');
  assert.equal(prepare(config, { ...source, title: 'feat(api): add a resource' }), 'minor');
  assert.equal(prepare(config, { ...source, title: 'feat!: require Node 24' }), 'major');
  assert.equal(prepare(config, { ...source, labels: [{ name: 'major' }] }), 'major');
  assert.equal(prepare(config, undefined, 'prerelease'), 'prerelease');
  assert.throws(() => prepare(config, undefined, '3.0.0'));
});
test('skip labels, closed PRs and disabled releases cannot trigger a bump', () => {
  for (const name of config.skipLabels) {
    assert.equal(prepare(config, { ...source, labels: [{ name }] }), undefined);
    assert.equal(plan({ ...merged, labels: [{ name }] }), undefined);
  }
  assert.equal(prepare(config, { ...source, merged: false }), undefined);
  assert.equal(prepare({ ...config, enabled: false }, undefined, 'major'), undefined);
  assert.equal(plan(merged, { ...config, enabled: false }), undefined);
});
test('only the merged version PR can publish, and never recursively proposes a bump', () => {
  assert.equal(prepare(config, merged), undefined);
  assert.equal(plan(merged), '3.0.0');
  for (const pr of [
    source,
    { ...merged, merged_at: null },
    { ...merged, merge_commit_sha: 'stale' },
    { ...merged, base: { ref: 'develop' } },
    { ...merged, head: { ref: branch, repo: { full_name: 'a/fork' } } },
  ]) {
    assert.equal(plan(pr), undefined);
  }
});
test('rejects mismatched manifests, rollbacks and unsupported versions', () => {
  assert.throws(() =>
    candidate(
      config,
      '2.14.20',
      pkg,
      { ...lock, version: '2.14.20' },
      [merged],
      'tested',
      repository
    )
  );
  const bump = (from, to) =>
    candidate(
      config,
      from,
      { ...pkg, version: to },
      { version: to, packages: { '': { version: to } } },
      [merged],
      'tested',
      repository
    );
  assert.equal(bump('3.0.0', '3.0.0'), undefined);
  assert.throws(() => bump('3.0.0', '2.15.0'));
  assert.throws(() => bump('3.0.0', '3.0.1;bad'));
  assert.throws(() => bump('3.0.0', '3.0.0-beta.1'));
  assert.equal(bump('3.0.0-beta.1', '3.0.0-beta.2'), '3.0.0-beta.2');
  assert.equal(bump('3.0.0-beta.2', '3.0.0'), '3.0.0');
});
test('chooses latest, previous or beta without rolling back latest', () => {
  const metadata = { 'dist-tags': { latest: '2.14.20' }, versions: {} };
  assert.deepEqual(publication(metadata, '3.0.0', 'abc'), { tag: 'latest', exists: false });
  assert.equal(publication(metadata, '2.9.1', 'abc').tag, 'previous');
  assert.equal(publication(metadata, '3.0.0-beta.0', 'abc').tag, 'beta');
});
test('a retry must match the published tarball', () => {
  const metadata = {
    'dist-tags': { latest: version },
    versions: { [version]: { dist: { integrity: 'abc' } } },
  };
  assert.equal(publication(metadata, version, 'abc').exists, true);
  assert.throws(() => publication(metadata, version, 'xyz'));
});
