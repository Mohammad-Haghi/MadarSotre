import type { Metadata } from "next"

import ProfilePhone from "@modules/account//components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import { notFound } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"
import { getTranslations } from "next-intl/server"
import { pageTitle } from "@lib/util/page-title"
import AccountPageHeader from "@modules/account/components/account-page-header"
import { SITE_NAME } from "@lib/util/env"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata.profile")

  return {
    title: pageTitle(t("title")),
    description: t("description", { siteName: SITE_NAME }),
  }
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()
  const t = await getTranslations("ProfilePage")

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <AccountPageHeader heading={t("heading")} description={t("description")} />
      <div className="flex w-full flex-col gap-4">
        <ProfileSection>
          <ProfileName customer={customer} />
        </ProfileSection>
        <ProfileSection>
          <ProfileEmail customer={customer} />
        </ProfileSection>
        <ProfileSection>
          <ProfilePhone customer={customer} />
        </ProfileSection>
        {/* <ProfilePassword customer={customer} /> */}
        <ProfileSection>
          <ProfileBillingAddress customer={customer} regions={regions} />
        </ProfileSection>
      </div>
    </div>
  )
}

const ProfileSection = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] px-5 py-5 small:px-7">
    {children}
  </div>
)
