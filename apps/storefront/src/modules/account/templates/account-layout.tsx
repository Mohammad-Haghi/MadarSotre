import type React from "react"

import AccountNav from "../components/account-nav"
import type { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout = async ({ customer, children }: AccountLayoutProps) => {
  return (
    <div className="flex-1" data-testid="account-page">
      <div className="flex-1 h-full flex flex-col">
        <div className="content-container grid grid-cols-1 gap-8 py-10 small:grid-cols-[240px_1fr] small:py-12">
          {customer && <AccountNav />}
          <div className={clx("min-w-0 flex-1", !customer && "col-span-full")}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
