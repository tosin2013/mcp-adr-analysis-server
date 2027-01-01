import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const branch = 'release/version-bump';

export function prepare(config, pr, requested) {
  if (!config.enabled) return;
  if (requested) {
    if (!['major', 'minor', 'patch', 'prerelease'].includes(requested)) {
      throw new Error('Unknown version bump');
    }
    return requested;
  }
  if (!pr?.merged || pr.head.ref === branch) return;
  const labels = pr.labels.map(label => label.name);
  if (config.skipLabels.some(label => labels.includes(label))) return;
  const rules = config.versionBumpRules;
  if (
    rules.major.labels.some(label => labels.includes(label)) ||
    /\bbreaking\b|^[\w-]+(?:\([^)]+\))?!:/i.test(pr.title) ||
    /BREAKING CHANGE:/i.test(pr.body ?? '')
  )
    return 'major';
  if (
    rules.minor.labels.some(label => labels.includes(label)) ||
    /^feat(?:ure)?(?:\([^)]+\))?:/i.test(pr.title)
  )
    return 'minor';
  return 'patch';
}

const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export function compare(a, b) {
  if (!stable.test(a) || !stable.test(b)) throw new Error('Expected stable semantic versions');
  const right = b.split('.');
  for (const [index, value] of a.split('.').entries()) {
    const delta = Number(value) - Number(right[index]);
    if (delta) return delta;
  }
  return 0;
}

export function candidate(config, before, pkg, lock, pulls, sha, repository) {
  if (!config.enabled || before === pkg.version) return;
  const pr = pulls.find(
    p =>
      p.merged_at &&
      p.merge_commit_sha === sha &&
      p.base.ref === 'main' &&
      p.head.repo?.full_name === repository &&
      p.head.ref === branch
  );
  if (!pr || config.skipLabels.some(label => pr.labels.some(l => l.name === label))) return;
  const version = pkg.version;
  if (
    pkg.name !== 'mcp-adr-analysis-server' ||
    lock.version !== version ||
    lock.packages[''].version !== version
  )
    throw new Error('Package and lockfile must agree');
  const match = /^(\d+\.\d+\.\d+)(?:-beta\.(0|[1-9]\d*))?$/.exec(version);
  if (!match || !stable.test(match[1])) throw new Error('Unexpected release version');
  const oldBase = before.split('-')[0];
  const delta = compare(match[1], oldBase);
  if (
    delta < 0 ||
    (delta === 0 &&
      (!before.includes('-') || (match[2] && Number(match[2]) <= Number(before.split('.').at(-1)))))
  ) {
    throw new Error('Version must increase');
  }
  return version;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = file => JSON.parse(readFileSync(file, 'utf8'));
  const config = read('.github/auto-release.config.json');
  if (process.argv[2] === 'prepare') {
    const event = read(process.env.GITHUB_EVENT_PATH);
    console.log(prepare(config, event.pull_request, process.env.BUMP) ?? '');
  } else if (process.argv[2] === 'publish') {
    const before = JSON.parse(
      execFileSync('git', ['show', 'HEAD^:package.json'], { encoding: 'utf8' })
    );
    const version = candidate(
      config,
      before.version,
      read('package.json'),
      read('package-lock.json'),
      read(process.argv[3]),
      process.env.GITHUB_SHA,
      process.env.GITHUB_REPOSITORY
    );
    console.log(version ?? '');
  }
}
