// Submit all sitemap URLs (or URLs given as args) to IndexNow.  Usage: node scripts/indexnow-submit.mjs [url ...]
const SITE = 'https://www.dodong.store'
const KEY = 'db051e699be897f5aaf8da2177e5ad24'
let urls = process.argv.slice(2)
if (!urls.length) {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text()
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
})
console.log(`IndexNow: ${urls.length} URLs -> HTTP ${res.status}`)
process.exit(res.ok ? 0 : 1)
