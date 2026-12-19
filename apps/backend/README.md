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
  Backend
</p>

<h4 align="center">
  <a href="https://docs.gorgojs.com/tools/medusa-dtc-starter">Starter documentation</a> |
  <a href="https://docs.medusajs.com">Medusa documentation</a> |
  <a href="https://gorgojs.com">Gorgo</a>
</h4>

<p align="center">
  The Medusa application behind <a href="../../README.md">Medusa DTC Starter by Gorgo</a>: Store and Admin APIs, the Admin dashboard, transactional emails, seed data for Iran and Persian, and the Integration Module for configuring providers without a redeploy.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Medusa-2.22-7c3aed" alt="Medusa 2.22" />
  <img src="https://img.shields.io/badge/Node-%3E%3D20.19-339933?logo=nodedotjs&logoColor=white" alt="Node >= 20.19" />
  <img src="https://img.shields.io/badge/PostgreSQL-15%2B-4169e1?logo=postgresql&logoColor=white" alt="PostgreSQL 15+" />
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" />
</p>

## Commands

| Task | pnpm | npm | yarn |
|---|---|---|---|
| Start in development mode with the Admin and hot reload | `pnpm dev` | `npm run dev` | `yarn dev` |
| Build the application, then copy the seed JSON into the build output | `pnpm build` | `npm run build` | `yarn build` |
| Start from the build | `pnpm start` | `npm start` | `yarn start` |
| Run migrations and sync links | `pnpm medusa db:migrate` | `npx medusa db:migrate` | `yarn medusa db:migrate` |
| Seed the store, regions, locales, and the demo catalog | `pnpm seed` | `npm run seed` | `yarn seed` |
| Lint with `@medusajs/eslint-plugin` | `pnpm lint` | `npm run lint` | `yarn lint` |
| Unit tests | `pnpm test:unit` | `npm run test:unit` | `yarn test:unit` |
| HTTP integration tests | `pnpm test:integration:http` | `npm run test:integration:http` | `yarn test:integration:http` |
| Module integration tests | `pnpm test:integration:modules` | `npm run test:integration:modules` | `yarn test:integration:modules` |

`medusa develop` runs `medusa lint` before it starts and refuses to boot on a lint error, while `medusa build` reports problems and builds anyway. Pass `--lint false` to either one to skip it.

## Environment Variables

Copy [`.env.template`](.env.template) to `.env`. Only `DATABASE_URL` has to be set for the application to boot, and every `supersecret` value has to be replaced before production.

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres@localhost/$DB_NAME` |
| `DB_NAME` | Database name interpolated into `DATABASE_URL` | `medusa_dtc_starter` |
| `STORE_CORS` | Allowed origins for the Store API | `http://localhost:8000,…` |
| `ADMIN_CORS` | Allowed origins for the Admin API | `http://localhost:5173,http://localhost:9000,…` |
| `AUTH_CORS` | Allowed origins for authentication | `http://localhost:5173,http://localhost:9000,…` |
| `JWT_SECRET` | Signing secret for JWTs | `supersecret` |
| `COOKIE_SECRET` | Signing secret for cookies | `supersecret` |
| `COOKIE_SECURE` | Set to `true` to send cookies over HTTPS only | `false` |
| `REDIS_URL` | Redis instance for the cache, event bus, and workflow engine in production | `redis://localhost:6379` |
| `USE_REDIS` | Set it to `true` to use `REDIS_URL` in development too | unset |
| `CACHE_REDIS_URL` | Separate Redis instance for the cache | `REDIS_URL` |
| `INTEGRATION_ENCRYPTION_KEY` | Encrypts the secret fields the Integration Module stores | `supersecret` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | SMTP transport for transactional emails | `smtp.example.com`, `587`, `false` |
| `SMTP_USER`, `SMTP_PASS` | SMTP credentials | — |
| `SMTP_FROM`, `SMTP_REPLY_TO` | Sender and reply-to addresses. `SMTP_FROM` carries the address; the name beside it comes from `STORE_NAME` | — |
| `STOREFRONT_URL` | Storefront base URL used in email links and revalidation webhooks | `http://localhost:8000` |
| `REVALIDATE_SECRET` | Sent as `x-revalidate-secret` to the storefront; must match its value | `supersecret` |
| `STOREFRONT_DEFAULT_LOCALE` | Fallback email language when the buyer's is unknown, one of the locales under `src/emails/i18n` | `en` |
| `STORE_NAME`, `STORE_EMAIL`, `STORE_PHONE`, `STORE_ADDRESS` | Store branding in email templates. `STORE_NAME` is also the sender name emails arrive under | — |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_REGION` | S3-compatible file storage, used when `NODE_ENV=production` | — |
| `MEDUSA_ADMIN_ONBOARDING_NEXTJS_DIRECTORY` | Storefront directory for Medusa's onboarding flow | `medusa-storefront` |

Installation, seed data, deployment, and everything else that spans both apps live in the [root README](../../README.md).

## Persian Admin

You use Persian throughout the Admin, including login and profile settings. The Vite plugin in `src/admin-config/persian.ts` restricts the dashboard language to `fa` and uses Medusa's bundled Persian translations. Rebuild the Admin after changing this configuration. Check the plugin against the dashboard bundle when you upgrade Medusa.

You enter Persian product names and descriptions in the catalog. Interface language settings do not translate stored catalog content or transactional emails.

## Admin Notifications

You see API failures in Persian toasts at the top of the screen. Expired sessions offer a sign-in action. You see a modal when a page cannot load, with actions to retry or return to Orders. Form validation stays beside its field. You keep shared messages in `src/admin/lib/error-message.ts` and notifications in `src/admin/lib/notifications.ts`.

You apply the same feedback to native Medusa pages through `src/admin-config/persian.ts`. Check the login and error boundary adapters when you upgrade Medusa. You keep technical errors out of the interface.

## Local Font

You use the bundled IRANSansX variable web font for interface text and controls. You keep its font file in `src/admin/assets/fonts` and its CSS in `src/admin/styles.css`. Vite bundles the font with the Admin.


## Persian And Iran Configuration

You use Persian as the only storefront and Admin interface language and Iran as the only sales region. Fresh databases seed Persian and the Iranian rial.

You register `src/modules/persian-translation` in `medusa-config.ts` to keep Medusa's translation models and migrations while replacing its default locale loader. The loader keeps only `fa` on every startup, so Medusa does not restore other catalog languages. Check this module against Medusa's module discovery behavior when you upgrade.

For an existing database, run `npm run configure:persian` from `apps/backend`. This removes other regions and catalog locales, restricts store currencies to the Iranian rial, and adds Persian catalog translations. Restart both apps afterward.


## Customer Login

Customers sign in with a username and password. You open the customer account creation page at `/app/customer-accounts` in Admin and enter their Iranian mobile number, username and password. Email is optional and the form does not request it. You can also reach the form from the link above the customer list. Open an existing customer details page to change their credentials. You can change either value there. Leave the password blank to keep it unchanged. Passwords require 8 to 256 characters and you cannot read a saved password.

Usernames accept 3 to 64 letters, digits, dots, hyphens or underscores. The backend trims and normalizes usernames and ignores letter case. You keep customer email addresses for order communication. Customers contact you for an account or a password reset. Admin staff continue to sign in with email and password.

You can verify username login, credential changes and validation with `npx medusa exec ./src/migration-scripts/check-username-auth.ts` from `apps/backend`. The script creates temporary customers and removes them afterward.


## Pickup Orders And Receipt Approval

You review pickup orders and private bank receipts in the payment section of `/app/orders` or at `/app/bank-orders`. You filter by username, phone and status. Approval captures the manual payment and records the approving admin and time. The fourth status, عدم نیاز به پرداخت, has no transition yet.

You add username, phone and payment status filters from the table's filter menu. Both pages use Medusa's DataTable with compact status chips and pagination. You clear individual filters or clear them all from the filter bar.

You reuse `src/admin/components/status-chip` for compact Admin labels. It uses Medusa's smallest Badge with rounded corners, theme colors and no status dot. You use `src/admin/components/payment-status-chip` for shared payment labels in tables and order details.

### Phone Order Review

You open `/app/bank-orders` from the Admin menu under **بررسی و تحویل سفارش‌ها**. You can also open it from **نمای ساده سفارش‌ها** on the Orders page. On phones, you see order cards instead of a wide table. You open **جستجو و فیلتر** to search by username or mobile number, select a payment status or refresh the list. The controls stay in a drawer so the orders remain visible. The list refreshes every minute.

You tap **مشاهده کالاها و پرداخت** to see product names, variants, quantities, the pickup location and payment information. You can call the customer or open the receipt image. You compare the receipt with the bank deposit before confirming payment. You confirm the approval in a separate dialog.

You open **جزئیات کامل و ثبت تحویل** to record fulfillment through Medusa's order details. Payment approval does not record product handover. You check existing delivery records before handing over products. This interface uses your existing Admin account permissions and does not create a restricted employee role.

On phones, the full order details page stacks product, payment and fulfillment rows. Long names, codes and contact information wrap within their sections. You keep the mobile overrides in `src/admin/styles.css`, scoped to the order details marker in `src/admin/widgets/bank-order.tsx`.

You keep a manual fulfillment option for every shipping profile you sell. The pickup endpoint reuses those options with a zero fee and the selected pickup location. You keep your configured File Module storage persistent. Local storage keeps private receipts in `private-uploads`, outside the public static directory. Receipt uploads use private access and authenticated receipt endpoints. You configure private object access when you use S3.

You use authenticated `POST /store/pickup-orders` to complete an owned cart and `POST /store/order-payments/:id` to submit a base64 image and tracking code. You review orders through `GET /admin/bank-orders` and approve with `POST /admin/bank-orders/:id/approve`.


## Shamsi Date Display

You see dates in the Persian calendar. You keep database timestamps, API values and date filter requests in their original format. You also use the Persian calendar in Admin date pickers and date tooltips.
