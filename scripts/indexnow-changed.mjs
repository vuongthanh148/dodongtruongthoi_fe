// Submit the public URLs affected by a commit to IndexNow.
// Usage: node scripts/indexnow-changed.mjs <sha> [--dry-run]
//        node scripts/indexnow-changed.mjs --urls "<url> <url>" [--dry-run]   (manual / workflow_dispatch)
// Same IndexNow payload as scripts/indexnow-submit.mjs. --dry-run prints the URLs and does not POST.
import { execFileSync } from 'node:child_process'

const SITE = 'https://www.dodong.store'
const KEY = 'db051e699be897f5aaf8da2177e5ad24'
const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const rest = args.filter((a) => a !== '--dry-run')

// Segments under src/app that are not public landing pages (or are covered by data/sitemap, not code).
const SKIP_SEGMENTS = new Set(['admin', 'api', 'components', 'cart', 'checkout', 'orders', 'saved', 'cam-nang'])
const ARTICLE_SOURCES = [/^src\/lib\/blog-[^/]+\.ts$/, /^src\/lib\/content-data\.ts$/, /^src\/app\/cam-nang\//]

function normalise(u) {
  try {
    const url = new URL(u)
    return url.host === new URL(SITE).host ? url.toString().replace(/\/$/, '') || SITE : null
  } catch {
    return null
  }
}

async function sitemapArticleUrls() {
  const res = await fetch(`${SITE}/sitemap.xml`)
  if (!res.ok) throw new Error(`sitemap HTTP ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).pathname.startsWith('/cam-nang/'))
}

let urls = new Set()
const urlsFlag = rest.indexOf('--urls')
if (urlsFlag !== -1) {
  for (const u of (rest[urlsFlag + 1] || '').split(/\s+/).filter(Boolean)) {
    const n = normalise(u)
    if (n) urls.add(n)
    else console.warn(`ignored (not on ${SITE}): ${u}`)
  }
} else {
  const sha = rest[0]
  if (!sha) {
    console.error('usage: node scripts/indexnow-changed.mjs <sha> [--dry-run] | --urls "<url> ..."')
    process.exit(2)
  }
  let files
  try {
    // --root so the first commit also lists its files; -m is not needed for a normal single-parent commit.
    files = execFileSync('git', ['diff-tree', '--no-commit-id', '--name-only', '-r', '-m', '--root', sha], { encoding: 'utf8' })
      .split('\n').filter(Boolean)
  } catch (e) {
    console.error(`git diff-tree failed for ${sha}: ${e.message}`)
    process.exit(1)
  }
  console.log(`${sha}: ${files.length} changed file(s)`)
  let articles = false
  for (const f of files) {
    if (ARTICLE_SOURCES.some((re) => re.test(f))) { articles = true; continue }
    const m = f.match(/^src\/app\/([^/]+)\/.+/)
    if (m && !SKIP_SEGMENTS.has(m[1]) && !/^[\[(_@]/.test(m[1])) urls.add(`${SITE}/${m[1]}`)
  }
  if (articles) {
    urls.add(`${SITE}/cam-nang`)
    try {
      for (const u of await sitemapArticleUrls()) urls.add(u)
    } catch (e) {
      console.warn(`could not read sitemap articles (${e.message}); submitting /cam-nang only`)
    }
  }
}

urls = [...urls]
if (urls.length === 0) {
  console.log('IndexNow: nothing to submit')
  process.exit(0)
}
if (dryRun) {
  console.log(`IndexNow (dry run): ${urls.length} URL(s)`)
  for (const u of urls) console.log(u)
  process.exit(0)
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
})
console.log(`IndexNow: ${urls.length} URLs -> HTTP ${res.status}`)
process.exit(res.ok ? 0 : 1)
