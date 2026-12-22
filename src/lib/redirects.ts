// Permanent redirects from the old Vietnamese public routes to the English ones. One hop only.
// Do NOT add a /lang-nghe/:path* rule: public/lang-nghe/*.jpg are still served at those URLs.

// Articles that were taken down (wrong sizes, prices or products): send readers to the list.
const TAKEN_DOWN_ARTICLES = ['chon-tranh-theo-menh', 'kich-thuoc-tranh', 'bay-dinh-dong', 'bao-quan-do-dong', 'y-nghia-mat-trong', 'qua-tang-tan-gia']

export type Redirect = { source: string; destination: string; permanent: true }

// Guide and policy slugs became English on 22/12/2026: [old, new]. Old /cam-nang and /chinh-sach links go straight to the new one.
const RENAMED_GUIDES = [
  ['chon-tranh-coi-nguon', 'how-to-choose-coi-nguon'],
  ['y-nghia-tranh-coi-nguon', 'meaning-of-coi-nguon'],
  ['qua-que-huong-cho-bo-me', 'gifts-for-parents'],
  ['qua-tan-gia-tranh-dong', 'housewarming-gifts'],
]
const RENAMED_POLICIES = [
  ['giao-hang', 'delivery'],
  ['bao-hanh', 'warranty'],
  ['thanh-toan', 'payment'],
]
const renamed = (list: string[][], from: string[], to: string): Redirect[] =>
  list.flatMap(([old, now]) => from.map((base) => ({ source: `${base}/${old}`, destination: `${to}/${now}`, permanent: true as const })))

export const REDIRECTS: Redirect[] = [
  ...renamed(RENAMED_GUIDES, ['/guides', '/cam-nang'], '/guides'),
  ...renamed(RENAMED_POLICIES, ['/policies', '/chinh-sach'], '/policies'),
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
