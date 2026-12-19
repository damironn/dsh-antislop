# Registry cleanup after publish

One-time housekeeping after publishing `dsh-antislop@4.2.0`. Run it after an interactive `npm login`; a granular token that bypasses 2FA cannot unpublish, so these steps need a session with a real 2FA challenge.

## Why these exist

| Leftover | Where it came from |
|---|---|
| `dsh-antislop@0.0.0-stage` | the registry creates this placeholder the first time a name is called by a staged publish; it is not a version we shipped |
| `dsh-antislop-probe-zz92` | a throwaway package used to test whether a token could publish at all |
| `dsh-antislop-probe-zz91` | same test, already gone |

`4.2.0` is the real package and `latest` already points there, so none of this affects installs. Clean it up so the name looks like one project.

## Steps

```bash
npm login                 # browser + 2FA; this is the part a token cannot do
npm whoami                # must print hirotomasato
```

Remove the throwaway package completely:

```bash
npm unpublish dsh-antislop-probe-zz92 --force
```

`--force` alone only drops `latest` and leaves the versions behind. Confirm it is gone, and if `0.0.0-stage` survives, remove that version too:

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://registry.npmjs.org/dsh-antislop-probe-zz92
npm unpublish dsh-antislop-probe-zz92@0.0.0-stage --force
```

The placeholder version on the real package cannot be deleted while publishing the name. Leave it, or ask npm support to remove it. It does not appear as `latest`, so it is invisible to anyone installing.

## Verify

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://registry.npmjs.org/dsh-antislop-probe-zz92   # 404
npm view dsh-antislop dist-tags                                                                # latest: 4.2.0
```

## After cleanup

Revoke every token that travelled through chat. npmjs.com → profile → **Access Tokens** → delete. Then, if tokens are needed again, create one with **Bypass two-factor authentication** checked and **Read and write (publish and stage)** — stage-only is what produced the placeholder in the first place.
