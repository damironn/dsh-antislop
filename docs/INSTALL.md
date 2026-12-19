# Install

Four ways in. Pick the one that matches how you want updates.

| Route | Command | Needs |
|---|---|---|
| **npm** (recommended) | `dsh plugin --profile <name> add dsh-antislop` | the registry |
| **Release URL** (recommended today) | `dsh plugin --profile <name> add <release .tgz URL>` | nothing but the URL |
| **Downloaded tarball** | `dsh plugin --profile <name> add /abs/path/dsh-antislop-4.2.0.tgz` | the file |
| **Repository** | `dsh plugin --profile <name> add https://github.com/damironn/dsh-antislop.git` | `git` and `pnpm` |
| **Local checkout** | `dsh plugin --profile <name> add /abs/path/dsh-antislop` | a clone, for development |

Desktop users can skip the terminal entirely: **Plugins** → **Add plugin** → paste the URL or pick the `.tgz`, then confirm.

## 0. npm

```bash
dsh plugin --profile "$DSH_PROFILE" add dsh-antislop
```

The shortest form there is. The registry answers metadata queries, so DSH checks the plugin's `engines.dsh` before installing and the Plugins page shows the installed version. Untested as a `dsh plugin add` in a live profile, but the package installs and loads from npm by name.

## 1. Release URL

One command, straight from the [latest release](https://github.com/damironn/dsh-antislop/releases/latest):

```bash
dsh plugin --profile "$DSH_PROFILE" add \
  https://github.com/damironn/dsh-antislop/releases/latest/download/dsh-antislop-4.2.0.tgz
```

DSH reads a `.tgz` URL as a tarball, so there is no Git clone, no `prepare` script, and no build approval. This is the easiest thing to hand to someone else. The path uses `releases/latest/download/` but keeps the version in the file name, so the link follows the newest release while still naming what it downloads. Pin an exact version by swapping `latest` for the tag you want.

Clone tarballs are **not** usable here. `https://github.com/damironn/dsh-antislop/archive/refs/tags/v4.2.0.tar.gz` unpacks with the package inside a `dsh-antislop-4.2.0/` folder and carries no `package.json` at the root, so DSH refuses it. Use the release asset.

## 1b. Downloaded tarball

If you downloaded `dsh-antislop-4.2.0.tgz` from the releases page first:

```bash
dsh plugin --profile "$DSH_PROFILE" add "$HOME/Downloads/dsh-antislop-4.2.0.tgz"
```

The same file as route 1, without the network at install time. The path must be absolute.

## 2. Repository

```bash
dsh plugin --profile "$DSH_PROFILE" add https://github.com/damironn/dsh-antislop.git
```

pnpm clones the repository and runs its `prepare` script, which rebuilds `lib/assets.js` from `tree/`. Two things can get in the way:

- **A blocked build script.** pnpm holds a Git install's `prepare` until you allow it. DSH prints the exact key to paste under `allowBuilds` in `<profile>/pnpm-workspace.yaml`; add it and re-run.
- **`pnpm` missing.** DSH exits with `pnpm was not found`; install pnpm and put it on `PATH`.

Pin a revision with the usual pnpm fragment if you want reproducible installs:

```bash
dsh plugin --profile "$DSH_PROFILE" add "https://github.com/damironn/dsh-antislop.git#<commit-sha>"
```

## 3. Local checkout

```bash
git clone https://github.com/damironn/dsh-antislop.git
dsh plugin --profile "$DSH_PROFILE" add "$PWD/dsh-antislop"
```

Use this while developing: the profile links the checkout, so edits under `lib/` show up after a restart without reinstalling.

## After install

1. Both plugins are on: `dsh-antislop` (the skill and the mode tool) and `dsh-antislop/tree` (the skills writer). Turn either off in **Plugins** if you do not want it.
2. **Open a new session.** Skills load at session start, so the current one will not show `dsh-antislop` in its catalog.
3. The skill loads by itself when a task touches UI, web pages, user-facing copy, or code comments.

## Verify it works

Start a new session and ask:

> Build me a landing page hero.

The agent should load the skill before writing anything, and end with the Delivery Gate report. If it writes a gradient hero with no mention of the gate, the skill did not load: check **Plugins** for the row and confirm it is enabled, then start another session.

## Deeper skills (optional)

The rulebook is one skill and needs nothing else. The six deeper skills live on disk, so a session can only load one once its folder exists:

```text
dsh-antislop_install_skills({})     // all six, into .dsh/skills of the current workspace
```

Ask the agent to run it, or call it yourself if your client exposes tools. Existing folders are kept unless you pass `overwrite: true`. Open a new session afterwards.

## Update

```bash
dsh plugin --profile "$DSH_PROFILE" remove dsh-antislop
dsh plugin --profile "$DSH_PROFILE" add <the newer release URL or repository>
```

A version-pinned URL keeps you on the release you installed, which is usually what you want. Point it at the new release URL to move.

Your preference file (`~/.config/dsh-antislop/settings.json`) survives an update. Skills already written into a workspace stay where they are; re-run `dsh-antislop_install_skills` with `overwrite: true` to refresh them.

## Remove

```bash
dsh plugin --profile "$DSH_PROFILE" remove dsh-antislop
```

Removes the bundle and both plugins. It does not touch `.dsh/skills` folders you generated, or the preference file.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `pnpm was not found` | pnpm is not on `PATH` | install pnpm, reopen the shell |
| A pending build script warning | pnpm blocks a Git install's `prepare` | add the printed key under `allowBuilds` |
| The skill is not in the catalog | the session started before the install | open a new session |
| `https://github.com/.../tree/main/...` fails to install | that is a web page, not a repository | use the `.git` URL or the tarball |
| `dsh-antislop_install_skills` wrote nothing | folders already exist | pass `overwrite: true` |
