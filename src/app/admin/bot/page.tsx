'use client'

import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { BotSwitchPanel } from '@/components/admin/bot/BotSwitchPanel'
import { BOT_COPY } from '@/lib/admin-bot'

export default function AdminBotPage() {
  return (
    <AdminGuard>
      <AdminLayout title={BOT_COPY.title} subtitle={BOT_COPY.subtitle}>
        <BotSwitchPanel />
      </AdminLayout>
    </AdminGuard>
  )
}
