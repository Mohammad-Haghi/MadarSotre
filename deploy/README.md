# Shop Server Deployment

Every push to `main` builds both apps on GitHub Actions and deploys the result to
[shop.ebadollah.com](https://shop.ebadollah.com). You can also run the workflow
manually from the Actions tab.

## Pipeline

1. `pnpm install --frozen-lockfile` runs on the runner.
2. The runner builds the backend (`.medusa/server`, including the Admin bundle) and the storefront (`.next`).
3. The release is packed into a tarball and streamed over SSH to a new directory under `/shop/releases/<release>`.
4. `deploy/finalize-release.sh` runs inside the container. It copies `start.sh` and the runtime scripts, hardlinks the shared Node.js and PostgreSQL runtimes from `/shop/data/runtime`, and hardlinks `node_modules` from the previous release.
5. The workflow runs `activate <release>` and `restart`, then polls `https://shop.ebadollah.com/deploy-version.txt` until it returns the new release name and `/` answers 200. If that times out, it logs the container output and rolls back to the previous release.

## Release layout

The container's root filesystem is read-only and non-root. Everything lives on the `/shop` volume:

| Path | Contents |
|---|---|
| `/shop/releases/<release>/start.sh` | Entry point that starts PostgreSQL, runs migrations, starts Medusa and Next.js, and keeps the proxy in the foreground on `0.0.0.0:8080` |
| `/shop/releases/<release>/runtime/` | Reverse proxy and DNS pin preload |
| `/shop/releases/<release>/node/`, `pgroot/` | Node.js 24 musl and PostgreSQL 17 runtime trees, hardlinked from `/shop/data/runtime` |
| `/shop/config/app.env` | Shared secrets and environment for every release |
| `/shop/data/pgdata/` | PostgreSQL data directory |
| `/shop/data/static/`, `private-uploads/` | Uploaded files |
| `/shop/data/pnpm-store/` | Offline pnpm store used during the initial dependency install |

## Repository secrets

The workflow reads these secrets from the repository settings:

| Secret | Value |
|---|---|
| `SHOP_SSH_PRIVATE_KEY` | Private key of the `shopdev` gateway user |
| `SHOP_KNOWN_HOSTS` | Pinned host key line for `[94.232.172.98]:2222` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Publishable API key from the seeded database, inlined into the storefront build |

## Dependency changes

The deployed container has no internet access, so the workflow does not run
`pnpm install` on the server. It hardlinks `node_modules` from the previous
release and fails with a message when `pnpm-lock.yaml` differs from the
previous release's lockfile.

When you change dependencies:

1. Build a fresh pnpm store for the Linux musl target and upload it to `/shop/data/pnpm-store/v10` (the store needs `supportedArchitectures` set to `os: [linux]`, `cpu: [x64]`, `libc: [musl, glibc]`).
2. Install the new `node_modules` in the active release directory with `pnpm install --offline --frozen-lockfile --store-dir /shop/data/pnpm-store`.
3. Re-run the workflow.

Until that is done, a lockfile change fails safely before activation and leaves
the running release untouched.

## Rollback

```sh
shop stop
shop 'activate <previous-release-name>'
shop start
```

`shop` is the SSH helper from the deployment guide:
`ssh -p 2222 -o IdentitiesOnly=yes -i ~/.ssh/ebadollah_shop shopdev@94.232.172.98`.

## Runtime constraints

- **Memory:** the container is limited to 512 MB. The stack runs at about 400 MB RSS. Increase the limit before expecting heavier traffic.
- **No internet egress:** server-side calls to `https://shop.ebadollah.com` go through `dns-pin.cjs`, which resolves the hostname to the host nginx (`192.168.112.2`). Next.js image optimization is disabled (`NEXT_IMAGE_UNOPTIMIZED=true`) so browsers load remote images directly.
- **Runtime changes:** Node.js and PostgreSQL live in `/shop/data/runtime`. Updating either is a manual server-side operation.
