import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildPreviewPath, parsePreviewQuery } from './preview-query.ts'

const IDS = ['vinh-quy-bai-to', 'coi-nguon-que-huong', 'chim-cong']

describe('parsePreviewQuery', () => {
  it('reads a good query', () => {
    assert.deepEqual(parsePreviewQuery({ painting: 'chim-cong', size: '155x255' }, IDS), { id: 'chim-cong', sizeIndex: 2 })
  })
  it('wrong painting falls back to the default', () => {
    assert.deepEqual(parsePreviewQuery({ painting: 'nope', size: '90x170' }, IDS), { id: 'coi-nguon-que-huong', sizeIndex: 0 })
  })
  it('falls back to the first painting when the default is missing', () => {
    assert.equal(parsePreviewQuery({ painting: 'nope' }, ['chim-cong']).id, 'chim-cong')
  })
  it('wrong size falls back to 127×237', () => {
    assert.equal(parsePreviewQuery({ painting: 'chim-cong', size: '10x10' }, IDS).sizeIndex, 1)
  })
  it('missing query', () => {
    assert.deepEqual(parsePreviewQuery({}, IDS), { id: 'coi-nguon-que-huong', sizeIndex: 1 })
  })
  it("accepts '127×237' and repeated params", () => {
    assert.equal(parsePreviewQuery({ size: '127×237' }, IDS).sizeIndex, 1)
    assert.equal(parsePreviewQuery({ painting: ['chim-cong', 'x'] }, IDS).id, 'chim-cong')
  })
})

describe('buildPreviewPath', () => {
  it('builds the path', () => {
    assert.equal(buildPreviewPath('chim-cong', 0), '/preview?painting=chim-cong&size=90x170')
  })
  it('bad index uses 127x237', () => {
    assert.equal(buildPreviewPath('chim-cong', 9), '/preview?painting=chim-cong&size=127x237')
  })
})
