# Release operator guide

## One-time setup

- In **Settings → Actions → General**, allow GitHub Actions to create pull requests. Keep required checks and branch protection on main. The workflow requests job-specific permissions for branch creation, PRs and workflow dispatch.
- In the npm package settings, verify the trusted publisher is GitHub Actions, owner `tosin2013`, repository `mcp-adr-analysis-server`, workflow `publish.yml`. This workflow uses GitHub-hosted runners and no named environment. The npm job requests a short-lived OIDC identity. No personal or npm access token is needed.
- Run **Verify release checkout** on main. This read-only check validates GitHub API access, checkout and release decision tests. It cannot verify write permissions or npm publishing authorization.

## Prepare and publish

1. Merge a normal PR to propose a bump, or run **Prepare release PR** on main with the desired bump. The manual action only prepares a PR. Use `no-release` on an ordinary PR to skip preparation. If a release PR already exists, automatic runs leave it for review. A manual run refreshes it against main.
2. Inspect the `release/version-bump` PR, including the proposed version, changelog and changes since the previous release. Confirm the [deprecation policy](../RELEASES.md#deprecation-policy) before a major release. Verify build, lint and both Node test checks on the current head. The workflow explicitly dispatches these checks because bot-created branches do not reliably trigger PR events.
3. A maintainer merges the version PR through normal branch protection. This is the publication approval. Close the proposal if you want to abandon it. Avoid merging a held version PR because that would advance the repository version without publishing.
4. Watch **Publish to NPM**. It validates the exact merge, runs tests and publishes a verified tarball. It tags that commit on GitHub only after npm verification. Stable versions then sync to the MCP Registry. Prereleases use the beta tag and skip registry sync.

## Recovery

- If PR creation fails, check the repository and organization Actions settings and branch rules. If required checks are absent, dispatch Build and Package, Lint and Test MCP Server on the version branch.
- If npm rejects OIDC, check the trusted publisher mapping and the runner's npm version (11.5.1 or newer). Never paste credentials into logs.
- Retry failed jobs on the original publish run. An existing npm version must have the identical tarball integrity. A conflicting tag or checksum requires investigation. Do not move a published tag.
- For a registry-only retry, run **Publish to MCP Registry** from main with the exact published stable version, without the v prefix.
