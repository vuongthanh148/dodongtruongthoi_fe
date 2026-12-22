// Permanent redirects from the old Vietnamese public routes to the English ones. One hop only.
// Do NOT add a /lang-nghe/:path* rule: public/lang-nghe/*.jpg are still served at those URLs.

// Articles that were taken down (wrong sizes, prices or products): send readers to the list.
const TAKEN_DOWN_ARTICLES = ['chon-tranh-theo-menh', 'kich-thuoc-tranh', 'bay-dinh-dong', 'bao-quan-do-dong', 'y-nghia-mat-trong', 'qua-tang-tan-gia']

export type Redirect = { source: string; destination: string; permanent: true }

export const REDIRECTS: Redirect[] = [
  // Taken-down articles first, so they win over the /cam-nang/:id pattern.
  ...TAKEN_DOWN_ARTICLES.flatMap((id) => [
    { source: `/cam-nang/${id}`, destination: '/guides', permanent: true as const },
    { source: `/guides/${id}`, destination: '/guides', permanent: true as const },
  ]),
  { source: '/lien-he', destination: '/contact', permanent: true },
  { source: '/cam-nang', destination: '/guides', permanent: true },
  { source: '/cam-nang/:id', destination: '/guides/:id', permanent: true },
  { source: '/lang-nghe', destination: '/craft-village', permanent: true },
  { source: '/huong-dan-mua-hang', destination: '/how-to-buy', permanent: true },
  { source: '/chinh-sach', destination: '/policies', permanent: true },
  { source: '/chinh-sach/:id', destination: '/policies/:id', permanent: true },
  { source: '/chinh-sach-bao-mat', destination: '/privacy-policy', permanent: true },
  { source: '/tranh-dong-coi-nguon', destination: '/products/coi-nguon-que-huong', permanent: true },
  // The Cội Nguồn info page was merged into the product page (22/12/2026).
  { source: '/coi-nguon', destination: '/products/coi-nguon-que-huong', permanent: true },
]
