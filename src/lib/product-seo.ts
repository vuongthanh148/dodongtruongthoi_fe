// Long text for a painting page: search title and description, plus the article folded under "Mô tả sản phẩm".
// One entry per painting that has an approved text; other paintings use their CMS title and description.
import { COI_NGUON_SEO } from '@/lib/coi-nguon-seo'
import { MA_DAO_SEO } from '@/lib/ma-dao-seo'
import { NGOC_DUONG_SEO } from '@/lib/ngoc-duong-seo'

export type SeoBlock =
  | { readonly type: 'p'; readonly text: string }
  | {
      readonly type: 'table'
      readonly caption: string
      readonly head: readonly string[]
      readonly rows: readonly (readonly string[])[]
    }

export interface ProductSeo {
  /** Name in the fold label: "Xem thêm về tranh …". */
  readonly shortName: string
  /** Day the text last changed (YYYY-MM-DD), for the sitemap. */
  readonly updated: string
  readonly seoTitle: string
  readonly metaDescription: string
  readonly h1: string
  readonly lead: readonly string[]
  readonly sections: readonly { readonly heading: string; readonly blocks: readonly SeoBlock[] }[]
  readonly faq: readonly { readonly q: string; readonly a: string }[]
}

export interface ProductSeoEntry {
  seo: ProductSeo
  /** "Đọc bài" beside the description title. */
  articleHref: string
  /** Related pages under the text. */
  links: { href: string; label: string }[]
}

const HOUSEWARMING = { href: '/guides/housewarming-gifts', label: 'gợi ý quà mừng nhà mới' }
const HOW_TO_HANG = { href: '/guides/how-to-hang-a-painting', label: 'cách treo tranh đồng' }
const COI_NGUON = { href: '/products/coi-nguon-que-huong', label: 'Cội Nguồn Quê Hương' }

export const PRODUCT_SEO: Record<string, ProductSeoEntry | undefined> = {
  'coi-nguon-que-huong': {
    seo: COI_NGUON_SEO,
    articleHref: '/guides/meaning-of-coi-nguon',
    links: [
      { href: '/guides/how-to-choose-coi-nguon', label: 'cách chọn tranh đồng Cội Nguồn Quê Hương' },
      { href: '/products/vinh-quy-bai-to', label: 'Vinh Quy Bái Tổ' },
      { href: '/products/ngoc-duong-phu-quy', label: 'Ngọc Đường Phú Quý nền đen' },
    ],
  },
  'ma-dao-thanh-cong': {
    seo: MA_DAO_SEO,
    articleHref: HOUSEWARMING.href,
    links: [HOUSEWARMING, HOW_TO_HANG, COI_NGUON, { href: '/products/chim-cong', label: 'Ngọc Đường Phú Quý' }],
  },
  'chim-cong': {
    seo: NGOC_DUONG_SEO,
    articleHref: HOUSEWARMING.href,
    links: [HOUSEWARMING, HOW_TO_HANG, COI_NGUON, { href: '/products/ma-dao-thanh-cong', label: 'Mã Đáo Thành Công' }],
  },
}
