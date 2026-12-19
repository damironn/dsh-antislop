<p align="center">
  <img src="dsh-antislop/assets/banner-light.png" alt="dsh-antislop — the filter an agent runs before it ships a screen" width="880">
</p>

<p align="center">
  <img alt="rules" src="https://img.shields.io/badge/rules-40%20in%203%20tiers-171717?style=flat-square">
  <img alt="DSH" src="https://img.shields.io/badge/DSH-0.2.0--rc.1%20…%200.3.0-171717?style=flat-square">
  <img alt="deps" src="https://img.shields.io/badge/runtime%20deps-0-cf5a3a?style=flat-square">
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-171717?style=flat-square">
</p>

A DeepSeek Harness plugin that keeps an agent from shipping the default AI screen. Forty rules in three tiers, a Delivery Gate you can audit line by line, and three dials that keep the output from going sterile. Maintained by [@damironn](https://github.com/damironn).

---

## Status

| | |
|---|---|
| Rules | 40 in 3 tiers (`R-01` … `R-40`), 5 craftsmanship criteria, Delivery Gate, dials |
| Plugins | 2 Host plugins, 0 runtime dependencies, no build step for the user |
| Skills | 1 registered skill, 6 optional folders written on request |
| Size | 54 KB rulebook, ~410 KB packed |

## Install

```bash
dsh plugin --profile "$DSH_PROFILE" add "$PWD/dsh-antislop"
```

Desktop: **Plugins** → **Add plugin** → folder or `.tgz`. Then open a new session; skills load at session start.

## Layout

```
dsh-antislop/          the bundle
  tree/                source of truth: core.md, VERSION, skills/<name>/
  lib/                 Host plugins; lib/assets.js is generated from tree/
  assets/ docs/        banner, plugin-page metadata, preview image
  locale/              en + zh display strings
  scripts/             build.mjs (tree → assets), banner.mjs (artwork), smoke.mjs (checks)
```

## Develop

```bash
cd dsh-antislop
npm run build     # rebuild lib/assets.js after any tree/ change
npm run banner    # re-render banner-light/dark.png (needs ImageMagick)
npm test          # build + contract checks
pnpm pack         # produce the tarball
```

`npm test` checks more than syntax: every `references/...` link in a skill must resolve to a file that actually ships, so a stripped-down build cannot leave a dead pointer behind.

## Design of the setup

| Decision | Reason |
|---|---|
| One skill, not seven | the rulebook is one document; seven copies of the same rules would sit in every catalog |
| Six skills written on request | optional depth, and DSH only discovers a skill once its folder is on disk |
| Rules inlined at pack time | no network fetch of its own instructions, no post-install step |
| Two entry points | a single export would force the installer tool on users who only want the rules |
| No `schemastery` import | the profile resolves this manifest, not this package, so config is validated in plain JavaScript |

## Licence

MIT, © 2026 [@damironn](https://github.com/damironn). See `dsh-antislop/LICENSE`.
