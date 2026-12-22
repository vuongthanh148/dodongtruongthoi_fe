import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEFAULT_HOME_CONFIG, parseHomeConfig } from './home-config.ts'

test('missing, broken or odd values show every block', () => {
  for (const raw of [undefined, '', 'not json', 'null', '[]', '{"sizePicker":"false"}']) {
    assert.deepEqual(parseHomeConfig(raw), DEFAULT_HOME_CONFIG)
  }
})

test('only an explicit false hides a block', () => {
  assert.deepEqual(parseHomeConfig('{"customerPhotos":false}'), { ...DEFAULT_HOME_CONFIG, customerPhotos: false })
  assert.deepEqual(parseHomeConfig(JSON.stringify(DEFAULT_HOME_CONFIG)), DEFAULT_HOME_CONFIG)
})
