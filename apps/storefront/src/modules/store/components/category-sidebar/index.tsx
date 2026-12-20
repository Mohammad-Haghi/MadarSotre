import type { HttpTypes } from "@medusajs/types"
import { Link } from "@i18n/navigation"
import { clx } from "@medusajs/ui"
import { getTranslations } from "next-intl/server"

import { StarOrnament } from "@modules/common/components/ornaments"
import SubcategoryFilter from "./subcategory-filter"

type CategorySidebarProps = {
  categories: HttpTypes.StoreProductCategory[]
  activeCategoryId?: string
}

const CategorySidebar = async ({
  categories,
  activeCategoryId,
}: CategorySidebarProps) => {
  const t = await getTranslations("CategoryMenu")
  const topLevel = categories.filter((c) => !c.parent_category_id)
  const activeCategory = categories.find((c) => c.id === activeCategoryId)
  const childCategories = activeCategory?.category_children ?? []

  return (
    <div className="hidden flex-col gap-5 lg:flex">
      <SubcategoryFilter
        subcategories={childCategories.map((c) => ({
          id: c.id,
          name: c.name,
          handle: c.handle,
        }))}
      />
      <div className="flex flex-col gap-1 rounded-[1.35rem] border border-store-gold/40 bg-[#fbf5e8] p-3">
        <span className="mb-1 flex items-center gap-2 px-2 pt-1 text-sm font-bold text-ui-fg-base">
          <StarOrnament
            className="h-4 w-4 text-store-gold-deep"
            strokeWidth={2}
          />
          {t("title")}
        </span>
        {topLevel.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.handle}`}
            className={clx(
              "txt-compact-small w-full rounded-xl px-3 py-2 text-ui-fg-subtle transition-colors hover:bg-[#f1e8d4] hover:text-ui-fg-base",
              {
                "bg-store-emerald font-semibold text-store-ivory hover:bg-store-emerald hover:text-store-ivory":
                  category.id === activeCategoryId,
              }
            )}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default CategorySidebar
