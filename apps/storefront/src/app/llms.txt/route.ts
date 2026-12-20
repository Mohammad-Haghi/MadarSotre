import { fetchWithoutLocale } from "@lib/config"
import { SITE_NAME, getBaseURL } from "@lib/util/env"
import { locales, localeLabels } from "@i18n/config"

const BASE_URL = getBaseURL().replace(/\/$/, "")

// Catalog sections are capped so the file stays scannable. Whatever is cut is
// stated in the output rather than silently dropped.
const PRODUCT_LIMIT = 100
const CATEGORY_LIMIT = 100
const COLLECTION_LIMIT = 50

// Fetched through `fetchWithoutLocale`: this document is not locale-scoped, so
// the catalog is read from the base records rather than a translation picked
// from the visitor's cookie.

// Backed by the same cache tags the /api/revalidate webhook busts, plus an
// hourly floor so the file still refreshes if a webhook is missed.
export const revalidate = 3600

type Entry = {
  handle?: string
  title?: string
  name?: string
  subtitle?: string | null
  description?: string | null
}

// Links omit the locale prefix: middleware 302s to the visitor's language, and
// every locale root is listed under ## Optional.
function url(path: string) {
  return `${BASE_URL}${path}`
}

/** Collapse to a single line — a stray newline would break the list item. */
function oneLine(value: string | null | undefined, max = 120) {
  if (!value) return ""
  const text = value.replace(/\s+/g, " ").trim()
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

function listItem(label: string, href: string, description?: string | null) {
  const note = oneLine(description)
  return note ? `- [${label}](${href}): ${note}` : `- [${label}](${href})`
}

function section(
  heading: string,
  items: string[],
  truncated?: { shown: number; total: number }
) {
  if (!items.length) return []
  const lines = [`## ${heading}`, "", ...items]
  if (truncated && truncated.total > truncated.shown) {
    lines.push(
      `- _${
        truncated.total - truncated.shown
      } more not listed here; the full set is in [sitemap.xml](${BASE_URL}/sitemap.xml)._`
    )
  }
  return [...lines, ""]
}

async function fetchCollections() {
  const { collections } = await fetchWithoutLocale<{ collections: Entry[] }>(
    "/store/collections",
    {
      query: { fields: "handle,title", limit: COLLECTION_LIMIT },
      next: { tags: ["collections"] },
      cache: "force-cache",
    }
  )
  return collections ?? []
}

async function fetchCategories() {
  const { product_categories } = await fetchWithoutLocale<{
    product_categories: Entry[]
  }>("/store/product-categories", {
    query: { fields: "handle,name,description", limit: CATEGORY_LIMIT },
    next: { tags: ["categories"] },
    cache: "force-cache",
  })
  return product_categories ?? []
}

async function fetchProducts() {
  const { products, count } = await fetchWithoutLocale<{
    products: Entry[]
    count: number
  }>("/store/products", {
    query: {
      fields: "handle,title,subtitle,description",
      limit: PRODUCT_LIMIT,
    },
    next: { tags: ["products"] },
    cache: "force-cache",
  })
  return { products: products ?? [], count: count ?? 0 }
}

export async function GET() {
  const [collections, categories, catalog] = await Promise.all([
    fetchCollections().catch(() => [] as Entry[]),
    fetchCategories().catch(() => [] as Entry[]),
    fetchProducts().catch(() => ({ products: [] as Entry[], count: 0 })),
  ])

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    "> Persian online shop for home and lifestyle products, dedicated to the memory",
    "> of Hazrat Fatemeh Zahra (s). The storefront is Persian only, right to left,",
    "> priced in Iranian rial and ships within Iran.",
    "",
    "Orders use courier delivery or in-store pickup. Payment is arranged after the",
    "order is placed: the customer transfers the amount and uploads the receipt in",
    "the account area for approval.",
    "",
    "Pages are served per locale under `/{locale}/…`. The links below omit the",
    "locale, so they resolve to the language negotiated from the request; add a",
    "locale prefix to pin one. Cart, checkout and account pages are deliberately",
    "absent from this file: they are per-session and disallowed in robots.txt.",
    "",
    ...section("Browse", [
      listItem(
        "Home",
        url(""),
        "Dedication and featured collections"
      ),
      listItem(
        "All products",
        url("/store"),
        "Full catalog with search, filtering and sorting"
      ),
    ]),
    ...section("Shop", [
      listItem("Customer service", url("/customer-service"), "Frequently asked questions"),
      listItem("Shipping", url("/shipping"), "Delivery methods and shipping cost"),
      listItem("Returns and exchanges", url("/returns"), "How to return or exchange an item"),
      listItem("Contact", url("/contact"), "How to reach the shop and track an order"),
      listItem("Privacy policy", url("/privacy"), "How personal data is handled"),
      listItem("Terms of use", url("/terms"), "Terms of ordering from the shop"),
    ]),
    ...section("Optional", [
      ...locales.map((locale) =>
        listItem(
          `${localeLabels[locale]} storefront`,
          `${BASE_URL}/${locale}`,
          `Same store in ${localeLabels[locale]}`
        )
      ),
      listItem(
        "sitemap.xml",
        `${BASE_URL}/sitemap.xml`,
        `Every product, category and collection URL across all ${locales.length} locales`
      ),
    ]),
    ...section(
      "Collections",
      collections
        .filter((c) => c.handle)
        .map((c) =>
          listItem(c.title || c.handle!, url(`/collections/${c.handle}`))
        )
    ),
    ...section(
      "Categories",
      categories
        .filter((c) => c.handle)
        .map((c) =>
          listItem(
            c.name || c.handle!,
            url(`/categories/${c.handle}`),
            c.description
          )
        )
    ),
    ...section(
      "Products",
      catalog.products
        .filter((p) => p.handle)
        .map((p) =>
          listItem(
            p.title || p.handle!,
            url(`/products/${p.handle}`),
            p.subtitle || p.description
          )
        ),
      {
        shown: Math.min(catalog.products.length, PRODUCT_LIMIT),
        total: catalog.count,
      }
    ),
  ]

  return new Response(`${lines.join("\n").trimEnd()}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
