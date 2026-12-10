# Meza's Conventional Changelog

## Why this preset exists
The preset groups `deps` commits under `Dependency updates` in release notes. Release tools that use the preset’s version recommendation can select a patch release for dependency-only changes. [Upstream Conventional Commits preset](https://conventional-changelog.js.org/presets/conventional-commits/)

## Usage
### semantic-release configuration

The preset requires Node.js 24 or later. To run it with semantic-release, use Node.js 24.10 or later for semantic-release 25, or Node.js 26.13 or later for semantic-release 26. [semantic-release 25 requirements](https://github.com/semantic-release/semantic-release/blob/v25.0.9/package.json) · [semantic-release 26 requirements](https://github.com/semantic-release/semantic-release/blob/v26.0.2/package.json)

Install `@meza/mezas-conventional-changelog` as a development dependency in the project that runs semantic-release.

Set `config` on the commit analyzer and release notes generator entries in your `plugins` array, replacing any existing `preset` option on those entries. The plugins use `presetConfig` only with `preset`. Keep your other plugins. If you are adding a `plugins` array for the first time, include the default plugins you rely on. [semantic-release plugin configuration](https://github.com/semantic-release/docs/blob/main/src/content/docs/usage/configuration.md#plugins)

```json
[
  ["@semantic-release/commit-analyzer", {
    "config": "@meza/mezas-conventional-changelog"
  }],
  ["@semantic-release/release-notes-generator", {
    "config": "@meza/mezas-conventional-changelog"
  }]
]
```

With the default release rules, non-breaking `deps` commits appear in release notes when another commit triggers a release. [Commit analyzer release rules](https://github.com/semantic-release/commit-analyzer#releaserules)

## License
Released under the [MIT License](LICENSE).
