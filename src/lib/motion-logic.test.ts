import a from 'node:assert/strict'
import { test } from 'node:test'
import { focusTargetIndex, pickLargestVisible, rollDirection } from './motion-logic.ts'

const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom })

test('picks the picture with the largest visible area', () => {
  const track = box(0, 0, 400, 300)
  const win = box(0, 0, 1000, 800)
  const pick = pickLargestVisible([box(-300, 0, 100, 300), box(110, 0, 510, 300)], [track, win])
  a.equal(pick?.index, 1)
  a.equal(pick?.visible.right, 400)
  a.equal(Math.round((pick?.share ?? 0) * 100), 73)
})

test('the window clips too', () => {
  const track = box(0, 0, 400, 300)
  const win = box(0, 250, 1000, 800)
  const pick = pickLargestVisible([box(0, 0, 400, 300)], [track, win])
  a.equal(Math.round((pick?.share ?? 0) * 100), 17)
})

test('nothing visible gives null', () => {
  a.equal(pickLargestVisible([box(500, 0, 900, 300)], [box(0, 0, 400, 300)]), null)
  a.equal(pickLargestVisible([], [box(0, 0, 10, 10)]), null)
})

test('roll direction', () => {
  a.equal(rollDirection(1, 2), 1)
  a.equal(rollDirection(3, 2), -1)
  a.equal(rollDirection('a', 'b'), 1)
  a.equal(rollDirection('a', 'b', -1), -1)
  a.equal(rollDirection(5, 6, -1), -1)
})

test('focus goes to the item now at the same place, else the previous, else nothing', () => {
  a.equal(focusTargetIndex(1, 3), 1)
  a.equal(focusTargetIndex(2, 2), 1)
  a.equal(focusTargetIndex(0, 0), -1)
})
