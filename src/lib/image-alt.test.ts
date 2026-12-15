import test from 'node:test'
import { strict as a } from 'node:assert'
import { productImageAlt } from './image-alt.ts'

test('single image: the product title', () => a.equal(productImageAlt('Tranh Đồng Chim Công', 0, 1), 'Tranh Đồng Chim Công'))
test('several images: position, never a file name', () => {
  a.equal(productImageAlt('Tranh Đồng Cội Nguồn Quê Hương', 2, 4), 'Tranh Đồng Cội Nguồn Quê Hương, ảnh 3 trên 4')
})
