// A category with no paintings is thin content: keep it out of search. An empty product list means the
// backend is in trouble, not that the category is empty, so that case stays indexable.
export function isCategoryEmpty(products: { categoryId: string }[], categoryId: string): boolean {
  if (products.length === 0) return false
  return !products.some((product) => product.categoryId === categoryId)
}
