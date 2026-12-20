import type { Metadata } from "next"
import { Suspense } from "react"

import { getBaseURL } from "@lib/util/env"
import BottomNav from "@modules/layout/components/bottom-nav"
import CartNotifications from "@modules/layout/components/cart-notifications"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <div className="pb-16 lg:pb-0">
        <Suspense fallback={null}>
          <CartNotifications />
        </Suspense>
        {props.children}
        <Footer />
      </div>
      <BottomNav />
    </>
  )
}
