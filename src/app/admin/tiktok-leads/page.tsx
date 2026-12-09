'use client'

import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { TikTokLeadsList } from '@/components/admin/tiktok-leads/TikTokLeadsList'
import { TIKTOK_LEADS_COPY } from '@/lib/tiktok-leads'

export default function AdminTikTokLeadsPage() {
  return (
    <AdminGuard>
      <AdminLayout title={TIKTOK_LEADS_COPY.title} subtitle={TIKTOK_LEADS_COPY.subtitle} mobileHideSidebar>
        <TikTokLeadsList />
      </AdminLayout>
    </AdminGuard>
  )
}
