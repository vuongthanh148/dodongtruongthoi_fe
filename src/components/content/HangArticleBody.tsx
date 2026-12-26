import { LivingRoom } from '@/components/room/LivingRoom'
import { HangDiagram } from '@/components/content/HangDiagram'
import { InlineText } from '@/components/content/InlineText'
import { HANG_ARTICLE as A, HANG_COVER } from '@/lib/blog-how-to-hang'
import { HOTLINE, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { ROOM_SIZES, paintingBox } from '@/lib/room-fit'
import { ROOM_PHOTOS } from '@/lib/room-photos'
import Link from 'next/link'

// Body of "Cách treo tranh đồng": cover (the living room, 127×237 on a 3 m wall), callout, tools, wall table,
// height with the diagram, wall types, six numbered steps, rooms, after hanging, support. Text: lib/blog-how-to-hang.ts.
const P = 'm-0 text-[16px] leading-[26px] text-[var(--text-secondary)] md:text-[18px] md:leading-[1.7]'
const H2 = 'm-0 mb-2 font-body text-[18px] leading-[1.4] font-semibold md:text-[22px]'

export function HangArticleBody() {
  const size = ROOM_SIZES[HANG_COVER.sizeIndex]
  const box = paintingBox(HANG_COVER.sizeIndex, ROOM_PHOTOS['coi-nguon-que-huong'].ratio)
  const [beforePhone, afterPhone] = A.support.text.split('{phone}')

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-[var(--border-gold)]">
        <LivingRoom
          wall={HANG_COVER.wall}
          wallCm={HANG_COVER.wall * 100}
          paintW={box.w}
          paintH={box.h}
          sizeH={size.h}
          sizeLabel={size.label}
          src={HANG_COVER.photo}
          stretch={box.filled}
        />
      </div>
      <p className={P}>
        <InlineText text={A.intro} />
      </p>
      <p className="m-0 rounded-lg bg-[var(--accent-subtle)] px-4 py-3.5 text-[16px] md:text-[17px] leading-[1.7] text-[var(--text-secondary)]">
        <b className="text-[var(--text-primary)]">{A.callout.lead}</b> {A.callout.text}
      </p>

      <section>
        <h2 className={H2}>{A.tools.heading}</h2>
        <p className={P}>{A.tools.text}</p>
      </section>

      <section>
        <h2 className={H2}>{A.wall.heading}</h2>
        <p className={P}>{A.wall.before}</p>
        <div className="my-3 overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-[16px] md:text-[17px] leading-[26px]">
            <thead>
              <tr className="border-b border-[var(--border-gold)] text-[var(--accent)]">
                {A.wall.head.map((h) => (
                  <th key={h} scope="col" className="py-2.5 pr-3 text-left align-top font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {A.wall.rows.map(([wall, painting]) => (
                <tr key={wall} className="border-b border-[var(--border-soft)]">
                  <td className="py-2.5 pr-3 align-top">{wall}</td>
                  <td className="py-2.5 align-top">{painting}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={P}>
          <InlineText text={A.wall.after} />
        </p>
      </section>

      <section>
        <h2 className={H2}>{A.height.heading}</h2>
        <p className={`${P} mb-4`}>{A.height.text}</p>
        <HangDiagram />
      </section>

      <section>
        <h2 className={H2}>{A.walls.heading}</h2>
        <dl className="m-0">
          {A.walls.items.map(([k, v], i) => (
            <div key={k} className={`py-2.5 md:py-3.5 ${i ? 'border-t border-[var(--border-soft)]' : ''}`}>
              <dt className="text-[16px] md:text-[18px] font-semibold">{k}</dt>
              <dd className={`${P} mt-0.5`}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className={H2}>{A.steps.heading}</h2>
        <ol className="m-0 grid list-none gap-3.5 p-0 md:gap-5">
          {A.steps.items.map(([k, v], i) => (
            <li key={k} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 md:grid-cols-[40px_minmax(0,1fr)] md:gap-3.5">
              <span
                aria-hidden="true"
                className="grid h-8 w-8 md:h-10 md:w-10 place-items-center rounded-full bg-[var(--accent)] text-[16px] md:text-[18px] font-bold text-[var(--on-accent,#fffdf7)]"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="m-0 mb-0.5 mt-0.5 font-body md:mt-1.5 text-[16px] md:text-[18px] font-semibold leading-7">{k}</h3>
                <p className={P}>{v}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className={H2}>{A.rooms.heading}</h2>
        <p className={P}>
          <InlineText text={A.rooms.text} />
        </p>
      </section>

      <section>
        <h2 className={H2}>{A.after.heading}</h2>
        <p className={P}>{A.after.text}</p>
      </section>

      <section>
        <h2 className={H2}>{A.support.heading}</h2>
        <p className={`${P} mb-4`}>
          {beforePhone}
          <span className="whitespace-nowrap">{formatPhone(HOTLINE)}</span>
          {afterPhone}
        </p>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-[auto_auto] md:justify-start">
          <Link href={A.support.primary.href} className="dd-btn dd-btn-solid !min-h-12">
            {A.support.primary.label}
          </Link>
          <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn !min-h-12">
            {A.support.secondary}
          </a>
        </div>
      </section>
    </>
  )
}
