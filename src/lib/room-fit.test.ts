import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ROOM_SIZES, fits, metres, paintingBox, parseSizeParam, resolveSize, roundWall, suggestedSize } from './room-fit.ts'

describe('suggestedSize', () => {
  it('follows the wall width', () => {
    assert.equal(suggestedSize(1.8), 0)
    assert.equal(suggestedSize(2.5), 0)
    assert.equal(suggestedSize(2.6), 1)
    assert.equal(suggestedSize(3.3), 1)
    assert.equal(suggestedSize(3.4), 2)
    assert.equal(suggestedSize(4.5), 2)
  })
  it('ignores float error', () => {
    assert.equal(suggestedSize(2.6 - 1e-12), 1)
    assert.equal(suggestedSize(0.1 * 26), 1)
    assert.equal(roundWall(3.3999999), 3.4)
  })
})

describe('resolveSize', () => {
  it("keeps the customer's size while the wall changes", () => {
    assert.equal(resolveSize(2.8, 0), 0)
    assert.equal(resolveSize(4.5, 0), 0)
    assert.equal(resolveSize(4.5, 1), 1)
  })
  it('drops it only while it does not fit', () => {
    assert.equal(resolveSize(2.0, 1), 0)
    assert.equal(resolveSize(2.3, 1), 0)
    assert.equal(resolveSize(2.4, 1), 1) // 237 cm fits a 2,4 m wall
    assert.equal(resolveSize(3.0, 2), 2)
    assert.equal(resolveSize(2.5, 2), 0)
    assert.equal(resolveSize(2.6, 2), 2) // 255 cm fits a 2,6 m wall
    assert.equal(resolveSize(2.6, null), 1)
  })
})

describe('fits', () => {
  it('disables oversize', () => {
    assert.equal(fits(2, 2.5), false)
    assert.equal(fits(2, 2.6), true)
    assert.equal(fits(1, 2.3), false)
    assert.equal(fits(1, 2.4), true)
    assert.equal(fits(0, 1.8), true)
    assert.equal(fits(9, 4), false)
  })
})

describe('metres', () => {
  it('formats', () => {
    assert.equal(metres(3), '3 m')
    assert.equal(metres(2.6), '2,6 m')
    assert.equal(metres(4.5), '4,5 m')
  })
})

describe('parseSizeParam', () => {
  it('accepts x, × and -', () => {
    assert.equal(parseSizeParam('127x237'), 1)
    assert.equal(parseSizeParam('127×237'), 1)
    assert.equal(parseSizeParam('127-237'), 1)
    assert.equal(parseSizeParam('237x127'), 1)
    assert.equal(parseSizeParam('90x170'), 0)
    assert.equal(parseSizeParam('155x255'), 2)
  })
  it('rejects the rest', () => {
    assert.equal(parseSizeParam(''), null)
    assert.equal(parseSizeParam(null), null)
    assert.equal(parseSizeParam('abc'), null)
    assert.equal(parseSizeParam('100x100'), null)
  })
})

describe('paintingBox', () => {
  it('fills the size when the photo ratio is close', () => {
    for (let i = 0; i < ROOM_SIZES.length; i++) {
      const b = paintingBox(i, 1.89)
      assert.equal(b.filled, true)
      assert.equal(b.w, ROOM_SIZES[i].w)
      assert.equal(b.h, ROOM_SIZES[i].h)
    }
  })
  it('null ratio means the size own ratio', () => {
    assert.deepEqual(paintingBox(1, null), { w: 237, h: 127, filled: true })
  })
  it('keeps the photo ratio fitted inside when too different (never crops)', () => {
    const b = paintingBox(1, 1.41)
    assert.equal(b.filled, false)
    assert.ok(Math.abs(b.w / b.h - 1.41) < 1e-9)
    assert.ok(b.w <= 237 && b.h <= 127)
    assert.ok(Math.abs(b.h - 127) < 1e-9) // height-limited
  })
  it('1.41 on the 155x255 size is within 16% and fills it', () => {
    assert.equal(paintingBox(2, 1.41).filled, true)
  })
})
