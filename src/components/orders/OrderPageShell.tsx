'use client'

import type { ReactNode } from 'react'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { TopBar } from '@/components/layout/TopBar'

type Crumb = { label: string; href?: string }

// Shared frame for the order lookup and order detail pages: header, breadcrumbs, page title, footer.
export function OrderPageShell({ title, crumbs, children }: { title: string; crumbs: Crumb[]; children: ReactNode }) {
  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)]">
      <DeskHeader />
      <TopBar />
      <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, ...crumbs]} />
      <PageHead title={title} />
      <Container>{children}</Container>
      <div className="flex-1" />
      <Footer />
    </div>
  )
}
