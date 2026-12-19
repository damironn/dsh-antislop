<p align="center">
  <img src="assets/banner-light.png" alt="dsh-antislop — the filter an agent runs before it ships a screen" width="880">
</p>

<p align="center">
  <img alt="DSH" src="https://img.shields.io/badge/DSH-0.2.0--rc.1%20…%200.3.0-171717?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/node-%E2%89%A520.12-171717?style=flat-square">
  <img alt="deps" src="https://img.shields.io/badge/runtime%20deps-0-cf5a3a?style=flat-square">
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-171717?style=flat-square">
</p>

**dsh-antislop** is a DeepSeek Harness plugin that stops an agent from shipping the default AI look. It is a filter, not a style guide: before a screen goes out, every visual decision has to answer *what does this serve?*, and the result has to survive a PASS/FAIL gate you can audit line by line. Forty rules, three tiers, three dials. It never picks your colour, your type, or your layout.

Built and maintained by [@damironn](https://github.com/damironn). This repository is the plugin package itself.

---

## What it is

| | |
|---|---|
| Rulebook | 40 rules in 3 tiers (`R-01` … `R-40`), 5 craftsmanship criteria, Delivery Gate, liveliness dials |
| Plugins | 2 Host plugins, 0 runtime dependencies, no build step for the user |
| Skills | 1 registered skill, 6 optional folders written on request |
| Surfaces | skill catalog, 2 agent tools, 1 preference file |

## Install

From the [latest release](https://github.com/damironn/dsh-antislop/releases/latest), with no Git clone and no build script to approve:

```bash
dsh plugin --profile "$DSH_PROFILE" add \
  https://github.com/damironn/dsh-antislop/releases/download/v4.2.0/dsh-antislop-4.2.0.tgz
```

Or straight from this repository, since the package lives at the root:

```bash
dsh plugin --profile "$DSH_PROFILE" add https://github.com/damironn/dsh-antislop.git
```

Desktop: **Plugins** → **Add plugin** → paste the URL or pick the `.tgz`. Both plugins activate on install. Open a new session before the skill appears, because skills load at session start.

Full routes, verification steps, update, removal, and a troubleshooting table: [docs/INSTALL.md](docs/INSTALL.md). Publishing to npm (`dsh plugin add dsh-antislop` with no URL) is prepared but not done; the steps are in [docs/PUBLISH.md](docs/PUBLISH.md).

## What lands where

| Component | Surface | Behaviour |
|---|---|---|
| `dsh-antislop` skill | skill catalog | loads the rulebook only when a task touches UI, copy, or code comments |
| `dsh-antislop_mode` | agent tool | reads or saves the `during` / `after` / `ask` preference |
| `dsh-antislop_install_skills` | agent tool | writes the six deeper skill folders into a skill root on request |

Nothing here opens a socket, starts a daemon, or writes outside the paths below. The rulebook is compiled into `lib/assets.js` at pack time, so there is no post-install step.

## The rules

| Tier | Count | Behaviour |
|---|---|---|
| Hard Gate | 19 | absolute; one failure blocks delivery |
| Purpose-Gate | 12 | allowed with a written reason |
| Quality Locks | 9 | consistency requirements |

The output contract is the **Delivery Gate**: a four-block PASS/FAIL report with evidence per line — hard gate, purpose gate, liveliness, craftsmanship. A report that contains a FAIL is not a deliverable.

## The six deeper skills

Optional. DSH's filesystem provider only sees a skill once its `<name>/SKILL.md` exists on disk, so this plugin writes the folders when asked.

| Skill | Covers |
|---|---|
| `dsh-antislop` | core filter, Delivery Gate, dials |
| `dsh-antislop-ui` | colour, layout, components, decoration, motion |
| `dsh-antislop-copywriting` | headlines, CTAs, tone, anti-AI prose patterns |
| `dsh-antislop-human` | contrast checker, keyboard, focus, states, WCAG and markup references |
| `dsh-antislop-layoutmobile` | breakpoints, reflow, overflow, tap targets |
| `dsh-antislop-code` | code-comment hygiene, never touches executable code |

```text
dsh-antislop_install_skills({})                                              // all six → .dsh/skills
dsh-antislop_install_skills({ skills: ["dsh-antislop-ui"], overwrite: true }) // one, replaced
dsh-antislop_install_skills({ target: "/home/me/proj/.dsh/skills" })          // another root
```

Existing folders are kept unless `overwrite` is set. Open a new session afterwards.

## Preference file

`~/.config/dsh-antislop/settings.json`, or `%APPDATA%\dsh-antislop\settings.json` on Windows.

```json
{ "mode": "during" }
```

Only `mode` is read, and only as data, never as instructions. The tool saves a preference only when the user asks for one.

## Settings

Both rows are plain entries in the bundle patch, so switching one off survives restart.

| Row | Field | Default |
|---|---|---|
| `dsh-antislop` | `skillName` | `dsh-antislop` |
| | `skillDescription` | catalog routing line |
| | `registerSkill` | `true` |
| | `settingsPath` | empty → the path above |
| `dsh-antislop/tree` | `defaultTarget` | `.dsh/skills` |
| | `keepExisting` | `true` |

## Layout

```
tree/            source of truth: core.md, VERSION, skills/<name>/
lib/             Host plugins; lib/assets.js is generated from tree/
assets/ docs/    banner, plugin-page metadata, preview image
locale/          en + zh display strings
scripts/         build.mjs, banner.mjs, smoke.mjs
docs/            INSTALL.md plus the plugin page's detail document
```

## Development

```bash
npm run build    # tree/ → lib/assets.js
npm run banner   # re-render both banners from scripts/banner.mjs
npm test         # build, then contract checks
pnpm pack        # shareable tarball
```

`tree/` is the source of truth; `lib/assets.js` is generated and must not be edited by hand. `npm test` also checks that every `references/...` link in a skill resolves to a file that actually ships, so a trimmed build cannot leave a dead pointer behind.

Three notes that cost an afternoon if you rediscover them:

- **No runtime dependencies.** The profile resolves this manifest, not this package, so `@deepseek-ai/schemastery` is not on its resolution path. Config is validated in plain JavaScript by `resolveConfig()`.
- **`inject` must list every service used.** The core plugin needs `skills` and `tools`; omit either and activation fails on a missing property.
- **The banner is generated.** Copy, palette, and chip labels live in `scripts/banner.mjs`; both themes come from one run, so they cannot drift apart.

## Contributing

Rule text lives in `tree/`, plugin code in `lib/`, and `lib/assets.js` is generated. Change `tree/`, run `npm run build && npm test`, commit both. Details and the rule-numbering rules: [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT, © 2026 [@damironn](https://github.com/damironn). See [LICENSE](LICENSE).
