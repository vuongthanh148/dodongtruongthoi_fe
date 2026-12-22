import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { FAR, NEAR, clamp, frameScale, pinchDist, pixelsPerCm, span } from './preview-geometry.ts'

describe('preview geometry', () => {
  it('clamp', () => {
    assert.equal(clamp(9, 1, 6), 6)
    assert.equal(clamp(-1, 0, 1), 0)
    assert.equal(clamp(0.5, 0, 1), 0.5)
  })
  it('frameScale cover vs contain, 0 while unmeasured', () => {
    assert.equal(frameScale(400, 800, 1200, 1600, true), 0.5)
    assert.equal(frameScale(400, 800, 1200, 1600, false), 400 / 1200)
    assert.equal(frameScale(0, 800, 1200, 1600, true), 0)
  })
  it('pixelsPerCm: 1600px over 1.33*4m of wall', () => {
    assert.ok(Math.abs(pixelsPerCm(1600, 0.25, 4) - (1600 * 0.25) / (1.33 * 4 * 100)) < 1e-12)
    assert.equal(pixelsPerCm(1600, 0, 4), 0)
  })
  it('pinchDist: apart = closer, together = further, clamped', () => {
    assert.equal(pinchDist(4, 100, 200), 2)
    assert.equal(pinchDist(4, 100, 50), FAR)
    assert.equal(pinchDist(2, 100, 400), NEAR)
    assert.equal(pinchDist(4, 100, 0), FAR)
  })
  it('span', () => {
    assert.equal(span({ x: 0, y: 0 }, { x: 3, y: 4 }), 5)
  })
})
