# Publish to npm

Why bother: `dsh plugin add dsh-antislop` with no URL at all. The registry answers metadata queries (name, version, engines, whether it is a bundle), so DSH can check compatibility before it installs, and updates show up as a version list in the Plugins page. A git URL or a tarball gives you neither.

The name `dsh-antislop` is free on npm as of 4.2.0. Nothing else has to change: the package is already a valid bundle.

## One-time setup

```bash
npm login                      # opens a browser; use an account that owns the name
npm whoami                     # confirm the account
npm view dsh-antislop version  # 404 expected while the name is still free
```

If you would rather publish unattended, create a **granular access token** with read/write on `dsh-antislop` and export it as `NODE_AUTH_TOKEN`. Do not paste it into a terminal you share.

## The one thing that must change

`"private": true` blocks publishing. Until it is removed, `npm publish` refuses:

```bash
npm pkg delete private
```

Do this on the publish commit, not before: a private package also tells pnpm "do not publish", which is the right default for a repo that ships through releases.

## Publish

```bash
npm run build      # regenerate lib/assets.js from tree/
npm test           # the gate
npm publish        # --access public is only needed for scoped names
```

`prepack` runs `node scripts/build.mjs` automatically, so the published tarball never carries stale rules. `prepare` is deliberately **not** used: it would run on every user's install, which is the approval prompt that the release tarball exists to avoid.

After publishing, confirm what the registry actually stored:

```bash
npm view dsh-antislop name version engines dsh
```

`dsh` must contain `bundle.patch`, and `engines.dsh` must be the supported range. If `dsh` is missing, DSH will not recognise the package as a bundle.

## After each release

```bash
npm version patch          # or minor / major; writes the git tag
git push --follow-tags
npm publish
```

Bump `tree/VERSION` in the same commit so the skill folder and the package agree.

## If a publish does not appear

`npm publish` can land the version in npm's staging area instead of the registry. The symptom is `npm view <name>@<version>` returning 404 while the name resolves, and the registry listing a `0.0.0-stage` placeholder as `latest`.

`npm stage list <name>` shows whether anything is staged. Publish the staged version with:

```bash
npm stage publish
```

Do not run `npm publish` again: the registry answers `409 Cannot publish over previously staged version`.

## Rollback

npm refuses to republish an existing version, so a bad release is fixed by publishing a new one:

```bash
npm deprecate dsh-antislop@4.2.0 "broken: use 4.2.1"
```

`npm unpublish` only works within 72 hours, and it breaks anyone who already pinned the version. Prefer a deprecation notice plus a fixed release.

## What this repo keeps doing either way

Publishing to npm does not remove the release tarball route. Some users are behind a proxy that blocks the registry, or run a profile pinned to a tarball. Keep `docs/INSTALL.md` listing both.
