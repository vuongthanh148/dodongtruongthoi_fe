import test from 'node:test'
import { strict as a } from 'node:assert'
import { REDIRECTS } from './redirects.ts'

const toRegex = (source: string) => new RegExp('^' + source.replace(/:[a-z]+/g, '[^/]+') + '$')
// First matching rule wins, like Next.
const resolve = (path: string) => REDIRECTS.find((r) => toRegex(r.source).test(path))

test('every redirect source resolves to exactly its own destination', () => {
  const sources = REDIRECTS.map((r) => r.source)
  a.equal(new Set(sources).size, sources.length, 'duplicate source')
  for (const r of REDIRECTS) {
    const sample = r.source.replace(/:[a-z]+/g, 'sample-id')
    a.equal(resolve(sample)?.destination.replace(/:[a-z]+/g, 'sample-id'), r.destination.replace(/:[a-z]+/g, 'sample-id'))
  }
})

test('no destination is itself a redirect source (one hop only)', () => {
  for (const r of REDIRECTS) {
    const dest = r.destination.replace(/:[a-z]+/g, 'sample-id')
    a.equal(resolve(dest), undefined, `${r.source} -> ${r.destination} chains`)
  }
})

test('taken-down articles go straight to the list, before the :id pattern', () => {
  a.equal(resolve('/cam-nang/kich-thuoc-tranh')?.destination, '/guides')
  a.equal(resolve('/guides/kich-thuoc-tranh')?.destination, '/guides')
  a.equal(resolve('/cam-nang/other')?.destination, '/guides/:id')
})

test('image folder URLs are never redirected', () => {
  a.equal(resolve('/lang-nghe/coi-nguon-phong-khach.jpg'), undefined)
})

test('both Cội Nguồn info URLs go straight to the product page', () => {
  a.equal(resolve('/coi-nguon')?.destination, '/products/coi-nguon-que-huong')
  a.equal(resolve('/tranh-dong-coi-nguon')?.destination, '/products/coi-nguon-que-huong')
})

test('renamed guides and policies: every old URL is one hop from the new one', () => {
  a.equal(resolve('/guides/chon-tranh-coi-nguon')?.destination, '/guides/how-to-choose-coi-nguon')
  a.equal(resolve('/cam-nang/y-nghia-tranh-coi-nguon')?.destination, '/guides/meaning-of-coi-nguon')
  a.equal(resolve('/chinh-sach/giao-hang')?.destination, '/policies/delivery')
  a.equal(resolve('/policies/warranty'), undefined)
})
