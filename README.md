<p align="center">
  <a href="https://www.medusajs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://user-images.githubusercontent.com/59018053/229103275-b5e482bb-4601-46e6-8142-244f531cebdb.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://user-images.githubusercontent.com/59018053/229103726-e5b529a3-9b3f-4970-8a1f-c6af37f087bf.svg">
      <img alt="Medusa logo" src="https://user-images.githubusercontent.com/59018053/229103726-e5b529a3-9b3f-4970-8a1f-c6af37f087bf.svg" height="58">
    </picture>
  </a>
</p>
<h1 align="center">Production-ready Medusa DTC Starter</h1>

<p align="center">
  by Gorgo
</p>

<h4 align="center">
  <a href="https://docs.gorgojs.com/tools/medusa-dtc-starter">Documentation</a> |
  <a href="https://dtc-starter-demo.gorgojs.com">Live demo</a> |
  <a href="https://gorgojs.com">Website</a>
</h4>

<p align="center">
  A production-ready <a href="https://medusajs.com/">Medusa</a> starter for direct-to-consumer commerce with a Medusa backend, a Persian Next.js storefront, a conversion-focused checkout, Iran, transactional emails, SEO with an <code>llms.txt</code> endpoint, and integrations you configure straight from the Medusa Admin.
</p>

<p align="center">
  <a href="https://t.me/medusajs_chat">
    <img src="https://img.shields.io/badge/Telegram-Medusa.js_Dev_Community_Chat-0088cc?logo=telegram&style=social" alt="Medusa.js Dev Community Chat on Telegram" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" />
  <img src="https://img.shields.io/badge/Medusa-2.22-7c3aed" alt="Medusa 2.22" />
  <img src="https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/Node-%3E%3D20.19-339933?logo=nodedotjs&logoColor=white" alt="Node >= 20.19" />
  <img src="https://img.shields.io/badge/pnpm-10-f69220?logo=pnpm&logoColor=white" alt="pnpm 10" />
</p>

<p align="center">
  <a href="https://static.gorgojs.com/videos/medusa-dtc-starter/demo/medusa-dtc-starter-demo-en.348974b8.mp4">
    <img src="https://static.gorgojs.com/videos/medusa-dtc-starter/demo/medusa-dtc-starter-demo-en-poster-play.f3b05c62.webp" alt="Watch the Medusa DTC Starter demo video" width="100%" style="border-radius: 8px; max-width: 720px;">
  </a>
</p>

<p align="center">
  <a href="https://static.gorgojs.com/videos/medusa-dtc-starter/demo/medusa-dtc-starter-demo-en.348974b8.mp4">▶ Watch the demo video</a>
</p>

## Features

Everything the official [Medusa DTC Starter](https://github.com/medusajs/dtc-starter) ships, plus:

- **Pickup checkout**. You sign in, select a pickup location and finalize your order before payment. You collect products at Golestan or Sayami.
- **Bank receipt payments**. You submit a receipt image and tracking code from your account orders. You review and approve receipts in Admin with username, phone and status filters.
- **Full localization** – [a Persian storefront](apps/storefront/src/i18n/config.ts) with RTL support, [Iran as the only seeded country](apps/backend/src/migration-scripts/data/regions/json) for sales regions, each with its own currency and shipping options, and [emails in all 36 languages](apps/backend/src/emails/i18n/messages).
- **Iran region** ? you shop in Iran using the Iranian rial. The storefront always selects Iran, including when you visit from another country.
- **Catalog search** – instant product search with highlighted matches, ready to swap for a dedicated engine such as [Meilisearch](https://www.meilisearch.com/).
- **Filterable catalog** – option filters, sorting, a category and subcategory sidebar, and a bottom sheet on mobile, with the selection kept in the URL so it can be shared as a link. The design borrows from the catalog of fashion brand [12 STOREEZ](https://12storeez.store).
- **Customer access** ? customers sign in with a username and password. You create customers with a mobile number, username and password at `/app/customer-accounts` in Admin. You manage saved credentials on the customer details page.
- **Transactional emails** – [React Email](https://react.email/) templates over SMTP, covering a new account, a password reset, an order and every status it passes through, a captured payment, and more. Every email reaches the buyer in the language they shopped in, and the Admin's "do not notify" checkbox is respected.
- **On-demand cache revalidation** – a backend subscriber posts a webhook to the storefront on every catalog and translation event, and the storefront revalidates exactly the affected pages.
- **[Integration Module](https://docs.gorgojs.com/medusa-modules/integration)** – payment, fulfillment, and ERP providers are configured under **Settings → Integrations** in the Admin, with no `medusa-config` edits and no redeploys.
- **SEO and AI optimization** – canonical URLs and hreflang alternates for Persian, a sitemap covering every catalog URL, `robots.txt`, Open Graph and Twitter images, and an [`llms.txt`](https://dtc-starter-demo.gorgojs.com/llms.txt) endpoint for AI crawlers. The demo storefront scores 100 in every PageSpeed Insights category on mobile.

## Repository Structure

```
medusa-dtc-starter/
├── apps/
│   ├── backend/            # Medusa application, Admin, and emails
│   └── storefront/         # Next.js 15 storefront on the App Router
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

Both apps have their own READMEs, [`apps/backend`](apps/backend/README.md) and [`apps/storefront`](apps/storefront/README.md). Every directory under `apps/backend/src` also keeps the Medusa framework reference for the primitive it holds.

## Requirements

- [Node.js](https://nodejs.org/) v20.19 or later, or v22.12 or later. The backend's `engines` field excludes v21.
- [PostgreSQL](https://www.postgresql.org/) v15 or later
- A package manager, any of npm, yarn, or pnpm
- [Redis](https://redis.io/), optional in development. Production uses it whenever `REDIS_URL` is set, development stays in memory unless you also set `USE_REDIS=true`.

### Package Managers

Both apps are ordinary npm packages, so npm, yarn, and pnpm all install and run them:

| Task | pnpm | npm | yarn |
|---|---|---|---|
| Install dependencies | `pnpm install` | `npm install` | `yarn install` |
| Run a package script | `pnpm <script>` | `npm run <script>` | `yarn <script>` |
| Run the Medusa CLI | `pnpm medusa <command>` | `npx medusa <command>` | `yarn medusa <command>` |

The repository itself is a pnpm workspace, so the root shortcuts under [Commands](#commands) go through it. With npm or yarn, install and run each app from its own directory instead. If [Corepack](https://nodejs.org/api/corepack.html) refuses to run another package manager because of the pinned `packageManager` field, either stay on pnpm or drop that field from the root [`package.json`](package.json).

## Getting Started

### Install with the Medusa CLI

```bash
pnpm dlx create-medusa-app@latest --repo-url https://github.com/gorgojs/medusa-dtc-starter
# npx create-medusa-app@latest …, yarn dlx create-medusa-app@latest …
```

`--repo-url` scaffolds from this repository instead of the official Medusa starter. The command also runs migrations, creates an admin user, and seeds the database. Pass `--no-migrations` to skip all three.

### Install Manually

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/gorgojs/medusa-dtc-starter.git
   cd medusa-dtc-starter
   pnpm install
   ```

2. Create the backend's environment file and point `DATABASE_URL` at a database that exists:

   ```bash
   cp apps/backend/.env.template apps/backend/.env
   ```

3. Run the migrations, create an admin user, and seed regions, locales, and the demo catalog:

   ```bash
   cd apps/backend
   pnpm medusa db:migrate
   pnpm medusa user -e admin@medusajs.com -p supersecret
   pnpm seed
   ```

4. Start the backend with `pnpm dev`, open the Admin at `http://localhost:9000/app`, and copy the publishable API key from **Settings → Publishable API Keys**.

5. Create the storefront's environment file and paste the key into it:

   ```bash
   cp apps/storefront/.env.template apps/storefront/.env.local
   ```

   ```bash
   # apps/storefront/.env.local
   NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_6c3...
   ```

6. Start the storefront from `apps/storefront` with `pnpm dev`. It runs on `http://localhost:8000`.

`pnpm dev` from the repository root starts both apps at once. See [Getting Started with Medusa DTC Starter](https://docs.gorgojs.com/tools/medusa-dtc-starter/getting-started) for the full walkthrough, including troubleshooting.

## Configuration

The backend needs a database and an encryption key for integration secrets. Everything else in [`apps/backend/.env.template`](apps/backend/.env.template) ships with working localhost defaults, apart from the SMTP block:

```bash
# apps/backend/.env
DATABASE_URL=postgres://postgres:@localhost:5432/medusa_dtc_starter
INTEGRATION_ENCRYPTION_KEY=supersecret
```

The storefront needs at least `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`. Both apps document their variables in full, [backend](apps/backend/README.md#environment-variables) and [storefront](apps/storefront/README.md#environment-variables). Replace every `supersecret` value before going to production.

## Seed Data

`pnpm backend:seed` from the repository root, or `pnpm seed` from `apps/backend`, seeds the store from JSON files under [`apps/backend/src/migration-scripts/data/`](apps/backend/src/migration-scripts/data), one file per region, one per locale, plus the demo catalog and shipping options.

The script skips everything when the sales channel from `data/store/json/store.json` already exists, so edits to the data files take effect on a fresh database. You seed only Iran, the Iranian rial and Persian catalog translations. Replace the demo catalog before launch. See [Customize Seed Data](https://docs.gorgojs.com/tools/medusa-dtc-starter/customize-seed-data) for the file formats.

## Add Integrations

The [Integration Module](https://docs.gorgojs.com/medusa-modules/integration) ([`@gorgo/medusa-integration`](https://www.npmjs.com/package/@gorgo/medusa-integration)) is already registered in [`medusa-config.ts`](apps/backend/medusa-config.ts) with an empty `providers` array. Install a payment, fulfillment, or ERP provider from the [Gorgo integrations catalog](https://gorgojs.com/medusa/plugins), add it to `providers`, and configure it under **Settings → Integrations** in the Admin. See [Browse and Add an Integration](https://docs.gorgojs.com/medusa-modules/integration/manage-integrations#browse-and-add-an-integration).

## Commands

Run these from the repository root with pnpm:

| Command | Description |
|---|---|
| `pnpm dev` | Start the backend and the storefront together |
| `pnpm backend:dev` | Start the backend only |
| `pnpm storefront:dev` | Start the storefront only |
| `pnpm backend:seed` | Seed the store, regions, locales, and the demo catalog |
| `pnpm build` | Build both apps |
| `pnpm start` | Start both apps from their builds |
| `pnpm lint` | Lint every app that defines a `lint` task |
| `pnpm test` | Run the `test` task in every app that defines one |

`pnpm lint` runs `medusa lint` in the backend and `next lint` in the storefront, and the storefront half needs `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` in the environment. `pnpm test` currently executes nothing, because neither app defines a `test` task. The backend's suites are `test:unit`, `test:integration:http`, and `test:integration:modules`, run from `apps/backend`.

## Deployment

Both apps deploy like any Medusa 2 and Next.js pair. A few starter-specific notes:

- The backend's `build` script also runs [`scripts/copy-migration-data.js`](apps/backend/scripts/copy-migration-data.js), which copies the seed JSON into the build output so the seed script can run from a build.
- Set `REDIS_URL` in production, and the backend uses Redis for its cache, event bus, and workflow engine instead of the in-memory defaults.
- Set `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, and `S3_REGION` to move file uploads to S3-compatible storage.
- Add the storefront and Admin origins to `STORE_CORS`, `ADMIN_CORS`, and `AUTH_CORS`, and set `STOREFRONT_URL` so revalidation webhooks and email links point at the real domain.
- On [Medusa Cloud](https://cloud.medusajs.com), set `MEDUSA_CLOUD_S3_HOSTNAME` and `MEDUSA_CLOUD_S3_PATHNAME` in the storefront so Next.js accepts images from the bucket.

## Documentation

- [Starter documentation](https://docs.gorgojs.com/tools/medusa-dtc-starter)
- [Medusa documentation](https://docs.medusajs.com)

## Support and Community

Connect with other Medusa developers on Telegram — [@medusajs_chat](https://t.me/medusajs_chat)

More Medusa channels: [GitHub Discussions](https://github.com/medusajs/medusa/discussions), [Discord](https://discord.com/invite/medusajs), [Medusa blog](https://medusajs.com/blog/), [Gorgo blog](https://gorgojs.com/blog/)

## License

MIT — see [LICENSE](LICENSE).

## Persian Interface

You use Persian as the only storefront and Admin interface language. The storefront uses `/fa` routes and right-to-left layouts. Old language links redirect to their Persian equivalents.

You manage product names and descriptions in Medusa Admin. The demo seed includes Persian catalog translations. Existing catalog records retain their base content. Enter Persian content for your live catalog.


## Persian And Iran Configuration

You use Persian as the only storefront and Admin interface language and Iran as the only sales region. Fresh databases seed Persian and the Iranian rial.

For an existing database, run `npm run configure:persian` from `apps/backend`. This removes other regions and catalog locales, restricts store currencies to the Iranian rial, and adds Persian catalog translations. Restart both apps afterward.


## Pickup Orders And Bank Receipts

You finalize signed-in customer orders by selecting گلستان or صیامی at checkout. You collect no payment at checkout and charge no pickup fee. Customers submit a JPEG, PNG or WebP bank receipt up to 5 MB and a tracking code from their account orders.

You filter payment statuses, usernames and phone numbers in the payment section of `/app/orders` in Admin. You also review the same payment table at `/app/bank-orders`. You filter by username, phone and payment status, open private receipt images and approve receipts. Orders move from در انتظار پرداخت to در انتظار تایید on receipt submission, then to پرداخت شده on approval. You reserve عدم نیاز به پرداخت for a future flow.
