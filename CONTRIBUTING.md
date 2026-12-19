# Contributing

Small project, short process.

## Before you change anything

```bash
npm install        # nothing to install: there are no dependencies, this only links the package
npm run build      # regenerate lib/assets.js from tree/
npm test           # build, then the contract checks
```

`npm test` is the gate. It builds, then checks that the rulebook is non-empty, that every skill in `tree/` has valid frontmatter, that every `references/...` link resolves to a file that actually ships, that the provider honours the DSH candidate contract, and that both tools behave with a fresh target directory.

## Where things live

| Path | Change it when |
|---|---|
| `tree/core.md` | changing the rules themselves |
| `tree/skills/<name>/` | changing a deeper skill |
| `lib/index.js`, `lib/tree.js` | changing plugin behaviour or tool contracts |
| `assets/banner-*.png` | a new banner image; they are static artwork, edit the PNG |
| `locale/*.json` | changing how the plugin describes itself in the Plugins page |
| `lib/assets.js` | **never**; it is generated |

After editing `tree/`, run `npm run build` and commit both the tree change and the regenerated `lib/assets.js`. A pull request that changes rules without rebuilding ships stale rules.

## Changing a rule

Rules are numbered, and other text cites them by number (`R-25`, `R-03`). Do not renumber, and do not reuse a retired number for a different rule. If a rule stops being valid, mark it retired in place so citations still resolve.

When you add a rule:

1. Give it the next free number in its tier.
2. Add it to the matching Delivery Gate block, since the gate is what makes it enforceable.
3. Check that any skill referencing the old text still makes sense.

## Changing a tool

The tool names (`dsh-antislop_mode`, `dsh-antislop_install_skills`) are part of the public surface. Sessions and the docs reference them by name. Renaming one is a breaking change: bump the minor version and update `docs/INSTALL.md`.

## Commits

Present tense, one idea per commit, and say why rather than what when the reason is not obvious from the diff. `npm test` must pass before you push.

## Licence

By contributing you agree your work ships under the repository's MIT licence.
