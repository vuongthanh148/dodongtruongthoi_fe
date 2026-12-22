import test from 'node:test'
import { strict as a } from 'node:assert'
import { shortTitle } from './short-title.ts'

test('drops a leading "Tranh Đồng " in any case', () => {
  a.equal(shortTitle('Tranh Đồng Cội Nguồn Quê Hương'), 'Cội Nguồn Quê Hương')
  a.equal(shortTitle('tranh đồng mã đáo thành công'), 'mã đáo thành công')
  a.equal(shortTitle('TRANH ĐỒNG Chim Công'), 'Chim Công')
})

test('leaves other titles alone', () => {
  a.equal(shortTitle('Chim Công'), 'Chim Công')
  a.equal(shortTitle('Bộ Tranh Đồng Tứ Quý'), 'Bộ Tranh Đồng Tứ Quý')
})

test('never returns an empty name', () => {
  a.equal(shortTitle('Tranh Đồng'), 'Tranh Đồng')
  a.equal(shortTitle('Tranh Đồng '), 'Tranh Đồng')
})
