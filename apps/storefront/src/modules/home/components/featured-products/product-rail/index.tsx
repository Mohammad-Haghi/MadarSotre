import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import type { HttpTypes } from "@medusajs/types"

import { Link } from "@i18n/navigation"
import { StarOrnament } from "@modules/common/components/ornaments"
import ProductPreview from "@modules/products/components/product-preview"
import { getTranslations } from "next-intl/server"

export default async function ProductRail({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const [t, { collections }] = await Promise.all([
    getTranslations(),
    listCollections({
      fields: "id, handle, title",
    }),
  ])

  if (!collections?.length) {
    return null
  }

  const collectionsWithProducts = await Promise.all(
    collections.map(async (collection) => {
      const {
        response: { products },
      } = await listProducts({
        regionId: region.id,
        queryParams: {
          collection_id: collection.id,
          fields: "*variants.calculated_price",
          limit: 4,
        },
      })

      return { collection, products }
    })
  )

  return collectionsWithProducts
    .filter(({ products }) => products.length > 0)
    .map(({ collection, products }) => (
      <li
        key={collection.id}
        className="content-container py-14 small:py-20"
      >
        <div className="mb-9 flex flex-col gap-5 small:flex-row small:items-end small:justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2 text-sm font-semibold text-store-gold-deep">
              <StarOrnament className="h-4 w-4" strokeWidth={2} />
              {t("ProductRail.eyebrow")}
            </span>
            <h2 className="h3-webs text-start">{collection.title}</h2>
            <p className="text-sm leading-7 text-ui-fg-subtle">
              {t("ProductRail.subtitle")}
            </p>
          </div>
          <Link
            href={`/collections/${collection.handle}`}
            className="store-pill-link self-start small:self-auto"
          >
            {t("ProductRail.viewAll")}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
            >
              <path
                d="M19 12H5m0 0 6-6m-6 6 6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 small:grid-cols-4 small:gap-x-6 small:gap-y-12">
          {products.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} isFeatured />
            </li>
          ))}
        </ul>
      </li>
    ))
}
