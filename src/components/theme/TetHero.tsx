import Link from 'next/link'

// Tết hero, built to the Claude Design "Hero Tết" handoff (project/app/tet-hero.jsx, CFG + "Ghi chú bàn giao").
// Three fixed stages: xl 1440×720 (≥1000px), md 768×860 (700–999px), sm 375×860 (<700px). Every coordinate below is the
// handoff's pixel value measured from the stage edge; it is rendered in container-query units (cqw), so the stage
// scales down proportionally when the viewport is narrower than the stage and is centred when it is wider.

const DIR = '/themes/tet/'
const PAINT = { src: '/craft-detail/coi-nguon-tong-the.jpg', w: 1600, h: 821, alt: 'Tranh đồng Cội Nguồn Quê Hương' }
const INK = '#3a2418'
const CRIMSON = '#8b1e1e'
const BRONZE = '#6b4423'
const IVORY = '#f7f0e3'

// width / height of the source files
const AR = { lan: 485 / 640, den: 157 / 760, banh: 800 / 678, cdTrai: 325 / 1100, cdPhai: 332 / 1100, lx: 418 / 760, daoDai: 1180 / 1301, daoNgan: 700 / 389 }

type Place = { left?: number; right?: number; top?: number; bottom?: number; z: number }
type Sized = Place & { w?: number; h?: number }

interface Cfg {
  W: number
  H: number
  daoDai: Sized
  daoNgan: Sized & { rot: number }
  cdTrai: Sized
  cdPhai: Sized
  den: Sized & { imgH?: number }
  lan: Sized
  banh: Sized
  lixi: { h: number; gap: number; fan: number; left: number; bottom: number; z: number }
  paint: { w: number; left: number; top: number; z: number }
  text: { left: number; top: number; w: number; z: number; h1: number; body: number; eyebrow: number; center?: boolean }
}

const CFG: Record<'xl' | 'md' | 'sm', Cfg> = {
  xl: {
    W: 1440, H: 720,
    daoDai: { w: 1000, right: -150, bottom: -250, z: 1 },
    daoNgan: { w: 226, left: 596, bottom: -8, z: 2, rot: 8 },
    cdTrai: { h: 452, left: 44, top: 32, z: 3 },
    cdPhai: { h: 452, right: 44, top: 32, z: 3 },
    den: { h: 236, left: 204, top: 0, z: 3 },
    lan: { h: 222, left: 22, bottom: 0, z: 3 },
    banh: { w: 232, right: 26, bottom: 0, z: 3 },
    lixi: { h: 190, left: 268, bottom: 6, gap: 60, fan: 15, z: 3 },
    paint: { w: 570, left: 636, top: 176, z: 4 },
    text: { left: 292, top: 116, w: 310, z: 5, h1: 54, body: 16, eyebrow: 13 },
  },
  md: {
    W: 768, H: 860,
    daoDai: { w: 640, right: -110, bottom: -150, z: 1 },
    daoNgan: { w: 150, left: 372, bottom: -4, z: 2, rot: 8 },
    cdTrai: { h: 300, left: 18, top: 20, z: 3 },
    cdPhai: { h: 300, right: 18, top: 20, z: 3 },
    den: { h: 170, left: 124, top: 0, z: 3 },
    lan: { h: 168, left: 10, bottom: 0, z: 3 },
    banh: { w: 172, right: 10, bottom: 2, z: 3 },
    lixi: { h: 150, left: 214, bottom: 8, gap: 46, fan: 14, z: 3 },
    paint: { w: 596, left: 86, top: 352, z: 4 },
    text: { left: 164, top: 72, w: 440, z: 5, h1: 48, body: 16, eyebrow: 13, center: true },
  },
  sm: {
    W: 375, H: 860,
    daoDai: { w: 470, right: -110, bottom: -110, z: 1 },
    daoNgan: { w: 110, left: 128, bottom: -2, z: 2, rot: 8 },
    cdTrai: { h: 232, left: 8, top: 14, z: 3 },
    cdPhai: { h: 232, right: 8, top: 14, z: 3 },
    den: { w: 34, h: 80, imgH: 196, left: 170, top: 0, z: 3 },
    lan: { h: 118, left: 4, bottom: 0, z: 3 },
    banh: { w: 108, right: 4, bottom: 6, z: 3 },
    lixi: { h: 130, left: 124, bottom: 8, gap: 28, fan: 12, z: 3 },
    paint: { w: 343, left: 16, top: 282, z: 4 },
    text: { left: 92, top: 86, w: 191, z: 5, h1: 28, body: 0, eyebrow: 12, center: true },
  },
}

const FONT_HEADING = 'var(--font-heading, var(--font-playfair), serif)'

function Stage({ mode, price }: { mode: 'xl' | 'md' | 'sm'; price: string | null }) {
  const c = CFG[mode]
  const t = c.text
  const sm = mode === 'sm'
  const u = (v: number) => `${((v / c.W) * 100).toFixed(4)}cqw` // handoff px -> % of stage width
  const place = (o: Place): React.CSSProperties => {
    const p: React.CSSProperties = { zIndex: o.z }
    if (o.left !== undefined) p.left = u(o.left)
    if (o.right !== undefined) p.right = u(o.right)
    if (o.top !== undefined) p.top = u(o.top)
    if (o.bottom !== undefined) p.bottom = u(o.bottom)
    return p
  }
  const abs: React.CSSProperties = { position: 'absolute', display: 'block', userSelect: 'none', pointerEvents: 'none' }
  const ph = Math.round((c.paint.w * PAINT.h) / PAINT.w)
  const lw = Math.round(c.lixi.h * AR.lx)
  const lixiW = lw + c.lixi.gap * 2
  const fan: [string, number, number, number, number][] = [
    ['li-xi-1', -c.lixi.fan, 0, 2, 0],
    ['li-xi-3', c.lixi.fan, 0, 1, 2 * c.lixi.gap],
    ['li-xi-2', 0, 10, 3, c.lixi.gap],
  ] // [file, rotate, lift, layer, left offset]

  const btn = (primary: boolean): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: `max(44px, ${u(48)})`, padding: `0 ${u(22)}`, borderRadius: 6,
    fontSize: `max(13px, ${u(15)})`, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', boxSizing: 'border-box',
    background: primary ? CRIMSON : '#fbf5e9', color: primary ? '#fffdf7' : BRONZE,
    border: primary ? `1px solid ${CRIMSON}` : `1.5px solid ${BRONZE}`,
  })
  const priceNode = price && <div style={{ fontSize: `max(15px, ${u(sm ? 18 : 22)})`, fontWeight: 700, color: CRIMSON, whiteSpace: 'nowrap' }}>{price}</div>
  const buy = (
    <Link href="/products/coi-nguon-que-huong" style={btn(true)}>Mua ngay</Link>
  )
  const look = (
    <Link href="/tranh-dong-coi-nguon" style={btn(false)}>Xem kỹ tranh</Link>
  )
  const eyebrowRule = (show: boolean): React.CSSProperties => ({ width: u(sm ? 14 : 28), height: 1.5, background: CRIMSON, opacity: 0.6, display: show ? 'block' : 'none' })

  return (
    <div
      data-tet-stage={mode}
      style={{
        position: 'relative', margin: '0 auto', width: `min(100%, ${c.W}px)`, aspectRatio: `${c.W} / ${c.H}`, overflow: 'hidden', isolation: 'isolate',
        containerType: 'inline-size', fontFamily: 'var(--font-body)',
        background: `radial-gradient(ellipse 60% 55% at ${sm ? 52 : 66}% ${sm ? 42 : 46}%, rgba(255,236,190,.75), rgba(255,236,190,0) 70%), linear-gradient(180deg, #f9f3e6 0%, ${IVORY} 55%, #efe3cb 100%)`,
      }}
    >
      {/* eslint-disable @next/next/no-img-element */}
      <img src={`${DIR}canh-dao-dai.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={1180} height={1301} style={{ ...abs, height: 'auto', width: u(c.daoDai.w!), ...place(c.daoDai) }} />
      <img src={`${DIR}canh-dao-ngan.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={700} height={389} style={{ ...abs, height: 'auto', width: u(c.daoNgan.w!), ...place(c.daoNgan), transform: `rotate(${c.daoNgan.rot}deg)` }} />
      <img src={`${DIR}cau-doi-trai.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={325} height={1100} style={{ ...abs, width: 'auto', height: u(c.cdTrai.h!), ...place(c.cdTrai) }} />
      <img src={`${DIR}cau-doi-phai.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={332} height={1100} style={{ ...abs, width: 'auto', height: u(c.cdPhai.h!), ...place(c.cdPhai) }} />
      {c.den.imgH ? (
        // Phone: only one lantern of the string, cropped to a 34 × 80 window from the top of the image.
        <div aria-hidden="true" style={{ ...abs, width: u(c.den.w!), height: u(c.den.h!), overflow: 'hidden', ...place(c.den) }}>
          <img src={`${DIR}den-long.webp`} alt="" draggable={false} loading="lazy" width={157} height={760} style={{ display: 'block', height: u(c.den.imgH), width: 'auto' }} />
        </div>
      ) : (
        <img src={`${DIR}den-long.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={157} height={760} style={{ ...abs, width: 'auto', height: u(c.den.h!), ...place(c.den) }} />
      )}
      <img src={`${DIR}lan.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={485} height={640} style={{ ...abs, width: 'auto', height: u(c.lan.h!), ...place(c.lan) }} />
      <img src={`${DIR}banh-chung.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" width={800} height={678} style={{ ...abs, height: 'auto', width: u(c.banh.w!), ...place(c.banh) }} />
      <div aria-hidden="true" style={{ position: 'absolute', left: u(c.lixi.left), bottom: u(c.lixi.bottom), width: u(lixiW), height: u(c.lixi.h + 24), zIndex: c.lixi.z, pointerEvents: 'none' }}>
        {fan.map(([k, rot, lift, z, left]) => (
          <img key={k} src={`${DIR}${k}.webp`} alt="" draggable={false} loading="lazy" width={418} height={760}
            style={{ position: 'absolute', bottom: 0, left: u(left), height: u(c.lixi.h), width: u(lw), zIndex: z, transform: `translateY(${u(-lift)}) rotate(${rot}deg)`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 6px 10px rgba(80,20,10,.28))' }} />
        ))}
      </div>
      <img
        src={PAINT.src} alt={PAINT.alt} width={PAINT.w} height={PAINT.h} loading="lazy" decoding="async"
        style={{ position: 'absolute', left: u(c.paint.left), top: u(c.paint.top), width: u(c.paint.w), height: u(ph), zIndex: c.paint.z, display: 'block', borderRadius: 4, boxShadow: '0 22px 44px -10px rgba(60,28,12,.45), 0 0 0 1px rgba(60,28,12,.25)' }}
      />
      {/* eslint-enable @next/next/no-img-element */}
      <div style={{ position: 'absolute', left: u(t.left), top: u(t.top), width: u(t.w), zIndex: t.z, textAlign: t.center ? 'center' : 'left', color: INK, display: 'flex', flexDirection: 'column', alignItems: t.center ? 'center' : 'flex-start', gap: u(sm ? 8 : 14) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: u(10), color: CRIMSON, fontSize: `max(10px, ${u(t.eyebrow)})`, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase' }}>
          <span aria-hidden="true" style={eyebrowRule(true)} />Tết sum vầy<span aria-hidden="true" style={eyebrowRule(!!t.center)} />
        </div>
        <h1 style={{ margin: 0, fontFamily: FONT_HEADING, fontWeight: 600, fontSize: u(t.h1), lineHeight: 1.12, color: '#5e1313' }}>Cội Nguồn<br />Quê Hương</h1>
        {t.body > 0 && <p style={{ margin: 0, fontSize: `max(12px, ${u(t.body)})`, lineHeight: 1.6, color: '#4d3a2b', maxWidth: u(330) }}>Chạm nổi trên đồng, làm tại Đại Bái.</p>}
        {mode === 'xl' && (<>{priceNode}<div style={{ display: 'flex', gap: u(10), marginTop: u(4) }}>{buy}{look}</div></>)}
        {mode === 'md' && <div style={{ display: 'flex', alignItems: 'center', gap: u(14), marginTop: u(2) }}>{priceNode}{buy}{look}</div>}
        {sm && priceNode}
      </div>
      {sm && <div style={{ position: 'absolute', left: u(16), right: u(16), top: u(c.paint.top + ph + 18), zIndex: 5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: u(10) }}>{buy}{look}</div>}
    </div>
  )
}

// Price comes from the product's own base price in the catalogue, never typed in.
export function TetHero({ price }: { price: number | null }) {
  const label = price && price > 0 ? `Từ ${(price / 1_000_000).toFixed(1).replace('.', ',')} triệu` : null
  const frame = { background: `linear-gradient(180deg, #f9f3e6 0%, ${IVORY} 55%, #efe3cb 100%)` }
  return (
    <section aria-label="Cội Nguồn Quê Hương" data-theme-hero="tet" style={{ ...frame, overflow: 'hidden' }}>
      <div className="hidden min-[1000px]:block"><Stage mode="xl" price={label} /></div>
      <div className="hidden min-[700px]:block min-[1000px]:hidden"><Stage mode="md" price={label} /></div>
      <div className="block min-[700px]:hidden"><Stage mode="sm" price={label} /></div>
    </section>
  )
}
