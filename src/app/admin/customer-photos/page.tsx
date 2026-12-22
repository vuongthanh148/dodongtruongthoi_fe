'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { CMS_BTN, CMS_BTN_DANGER, CMS_BTN_PRIMARY, CMS_INPUT, CmsField, CmsSwitch } from '@/components/admin/cms'
import { adminDelete, adminGet, adminPut, adminUpload } from '@/lib/admin-api'
import { shortTitle } from '@/lib/short-title'
import type { AdminCustomerPhoto, AdminProduct } from '@/lib/types'

type Patch = Partial<Pick<AdminCustomerPhoto, 'caption' | 'sort_order' | 'is_active' | 'product_id'>>

function photoForm(file: File, caption: string, sortOrder: number, isActive: boolean, productId?: string | null): FormData {
  const data = new FormData()
  data.append('file', file)
  data.append('caption', caption)
  data.append('sortOrder', String(sortOrder))
  data.append('isActive', String(isActive))
  if (productId) data.append('productId', productId)
  return data
}

export default function AdminCustomerPhotosPage() {
  const [rows, setRows] = useState<AdminCustomerPhoto[] | null>(null)
  const [products, setProducts] = useState<Pick<AdminProduct, 'id' | 'title'>[]>([])
  const [failed, setFailed] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const addRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    const data = await adminGet<AdminCustomerPhoto[]>('/customer-photos')
    setFailed(data === null)
    if (data) setRows(data)
  }, [])

  useEffect(() => {
    queueMicrotask(load)
    adminGet<AdminProduct[]>('/products').then((list) => setProducts(list ?? []))
  }, [load])

  // The API sends product_id once it can store it.
  const canLink = (rows ?? []).some((row) => row.product_id !== undefined)
  const unlinked = canLink ? (rows ?? []).filter((row) => row.is_active && !row.product_id).length : 0

  // A new photo starts hidden, so the place can be filled in before customers see it.
  async function add(file: File) {
    setBusyId('new')
    const last = Math.max(0, ...(rows ?? []).map((row) => row.sort_order))
    const created = await adminUpload<AdminCustomerPhoto>('/customer-photos', photoForm(file, '', last + 1, false))
    setBusyId(null)
    if (!created) {
      toast.error('Không tải được ảnh lên.')
      return
    }
    toast.success('Đã thêm ảnh, đang ẩn. Điền địa điểm rồi bật hiện.')
    await load()
  }

  async function update(photo: AdminCustomerPhoto, patch: Patch) {
    const next = { ...photo, ...patch }
    setBusyId(photo.id)
    const saved = await adminPut<AdminCustomerPhoto>(`/customer-photos/${photo.id}`, {
      caption: (next.caption ?? '').trim(),
      sort_order: next.sort_order,
      is_active: next.is_active,
      ...(canLink ? { product_id: next.product_id ?? '' } : {}),
    })
    setBusyId(null)
    if (!saved) {
      toast.error('Chưa lưu được ảnh.')
      return false
    }
    setRows((prev) => (prev ?? []).map((row) => (row.id === photo.id ? { ...row, ...patch } : row)))
    toast.success('Đã lưu ảnh.')
    return true
  }

  // The API cannot change the file of a photo: upload the new one with the same details, then delete the old one.
  async function replaceFile(photo: AdminCustomerPhoto, file: File) {
    setBusyId(photo.id)
    const created = await adminUpload<AdminCustomerPhoto>('/customer-photos', photoForm(file, photo.caption ?? '', photo.sort_order, photo.is_active, photo.product_id))
    if (!created) toast.error('Không tải được ảnh mới, ảnh cũ vẫn còn.')
    else if (await adminDelete(`/customer-photos/${photo.id}`)) toast.success('Đã đổi ảnh.')
    else toast.error('Đã thêm ảnh mới nhưng chưa xoá được ảnh cũ.')
    setBusyId(null)
    await load()
  }

  async function remove(photo: AdminCustomerPhoto) {
    if (!window.confirm('Xoá ảnh khách hàng này? Không khôi phục được.')) return
    setBusyId(photo.id)
    const ok = await adminDelete(`/customer-photos/${photo.id}`)
    setBusyId(null)
    if (!ok) {
      toast.error('Không xoá được ảnh.')
      return
    }
    toast.success('Đã xoá ảnh.')
    await load()
  }

  return (
    <AdminGuard>
      <AdminLayout
        title="Ảnh khách hàng"
        subtitle="Hiển thị ở trang chủ và trang sản phẩm"
        actions={
          <button type="button" disabled={busyId !== null} onClick={() => addRef.current?.click()} className={CMS_BTN_PRIMARY}>
            <Plus size={16} aria-hidden />
            {busyId === 'new' ? 'Đang tải…' : 'Thêm ảnh'}
          </button>
        }
      >
        <input
          ref={addRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void add(file)
          }}
        />
        {failed ? <p role="alert">Không tải được danh sách ảnh. Vui lòng tải lại trang.</p> : null}
        {!failed && rows === null ? <p>Đang tải…</p> : null}
        {rows?.length === 0 ? <p>Chưa có ảnh nào.</p> : null}
        {unlinked > 0 ? (
          <p className="m-0 mb-4 rounded-lg border border-[var(--admin-warn)] bg-[var(--admin-warn-bg)] px-4 py-3 text-[14px] font-semibold text-[var(--admin-warn)]">{unlinked} ảnh chưa gắn sản phẩm</p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
          {(rows ?? []).map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              products={canLink ? products : null}
              busy={busyId !== null}
              onUpdate={(patch) => update(photo, patch)}
              onReplace={(file) => void replaceFile(photo, file)}
              onDelete={() => void remove(photo)}
            />
          ))}
        </div>
      </AdminLayout>
    </AdminGuard>
  )
}

function PhotoCard({
  photo,
  products,
  busy,
  onUpdate,
  onReplace,
  onDelete,
}: {
  photo: AdminCustomerPhoto
  /** Paintings to choose from; null = the API cannot store the link. */
  products: Pick<AdminProduct, 'id' | 'title'>[] | null
  busy: boolean
  onUpdate: (patch: Patch) => Promise<boolean>
  onReplace: (file: File) => void
  onDelete: () => void
}) {
  const saved = photo.caption ?? ''
  const [place, setPlace] = useState(saved)
  const [order, setOrder] = useState(String(photo.sort_order))
  const fileRef = useRef<HTMLInputElement>(null)
  const name = saved || 'chưa có địa điểm'
  const changed = place.trim() !== saved.trim() || (Number(order) || 0) !== photo.sort_order

  return (
    <article className="overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.image_url} alt={`Ảnh khách hàng: ${name}`} className={`block aspect-video w-full object-cover ${photo.is_active ? '' : 'opacity-50'}`} />
      <form
        className="grid gap-3 p-3.5"
        onSubmit={(e) => {
          e.preventDefault()
          void onUpdate({ caption: place.trim(), sort_order: Number(order) || 0 })
        }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_84px] gap-3">
          <CmsField label="Địa điểm">
            <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Phòng khách, Bắc Ninh" className={CMS_INPUT} />
          </CmsField>
          <CmsField label="Thứ tự">
            <input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className={CMS_INPUT} />
          </CmsField>
        </div>
        {products ? (
          <CmsField label="Sản phẩm" hint={photo.product_id ? undefined : 'Chưa chọn'}>
            <select
              value={photo.product_id ?? ''}
              disabled={busy}
              onChange={(e) => void onUpdate({ product_id: e.target.value || null })}
              className={`${CMS_INPUT} ${photo.product_id ? '' : '!border-[var(--admin-warn)] !bg-[var(--admin-warn-bg)]'}`}
            >
              <option value="">Chọn sản phẩm</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {shortTitle(p.title)}
                </option>
              ))}
            </select>
          </CmsField>
        ) : null}
        {changed ? (
          <button type="submit" disabled={busy} className={CMS_BTN_PRIMARY}>
            Lưu
          </button>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CmsSwitch on={photo.is_active} label={`Hiện ảnh ${name}`} disabled={busy} onChange={(next) => void onUpdate({ is_active: next })} />
          <span className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={CMS_BTN}>
              Đổi ảnh
            </button>
            <button type="button" disabled={busy} onClick={onDelete} className={CMS_BTN_DANGER}>
              Xoá
            </button>
          </span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) onReplace(file)
          }}
        />
      </form>
    </article>
  )
}
