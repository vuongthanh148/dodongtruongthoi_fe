'use client'

import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { TikTokSyncPanel } from '@/components/admin/tiktok-sync/TikTokSyncPanel'
import { TIKTOK_SYNC_COPY } from '@/lib/tiktok-sync'

export default function AdminTikTokSyncPage() {
  return (
    <AdminGuard>
      <AdminLayout title={TIKTOK_SYNC_COPY.title} subtitle={TIKTOK_SYNC_COPY.subtitle}>
        <TikTokSyncPanel />
      </AdminLayout>
    </AdminGuard>
  )
}
