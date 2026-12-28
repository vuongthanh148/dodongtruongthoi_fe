'use client'

import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { SeoPanel } from '@/components/admin/seo/SeoPanel'
import { SEO_COPY } from '@/lib/admin-seo'

export default function AdminSeoPage() {
  return (
    <AdminGuard>
      <AdminLayout title={SEO_COPY.title} subtitle={SEO_COPY.subtitle}>
        <SeoPanel />
      </AdminLayout>
    </AdminGuard>
  )
}
