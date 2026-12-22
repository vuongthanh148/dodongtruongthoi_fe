// Straight-on photos of a painting, one per size. They are ordinary product images with two labels (attrs):
// view=front and size=<size code>. Pure (no '@/' imports) for `node --test`.

export const VIEW_KEY = 'view'
export const FRONT_VALUE = 'front'
export const SIZE_KEY = 'size'

interface Labelled {
  name?: string
  attrs?: { key: string; value: string }[]
}

const label = (img: Labelled, key: string) => img.attrs?.find((a) => a.key === key)?.value

export function frontAttrs(sizeCode: string): { key: string; value: string }[] {
  return [
    { key: VIEW_KEY, value: FRONT_VALUE },
    { key: SIZE_KEY, value: sizeCode },
  ]
}

/** The photo in the slot of one size (CMS). */
export function frontOfSize<T extends Labelled>(images: T[], sizeCode: string): T | undefined {
  return images.find((img) => label(img, VIEW_KEY) === FRONT_VALUE && label(img, SIZE_KEY) === sizeCode)
}

/** The size's own photo, else a front photo without a size (label, or 'front' in the file name). */
export function pickFront<T extends Labelled>(images: T[], sizeCode: string): T | undefined {
  return (
    frontOfSize(images, sizeCode) ??
    images.find((img) => !label(img, SIZE_KEY) && (label(img, VIEW_KEY) === FRONT_VALUE || (img.name ?? '').toLowerCase().replace(/\.[a-z0-9]{2,5}$/, '').includes(FRONT_VALUE)))
  )
}

/** Photos for the product page: a photo made for another size is left out, unless nothing else is left. */
export function galleryImages<T extends Labelled>(images: T[], sizeCode: string | null | undefined): T[] {
  const shown = images.filter((img) => {
    const size = label(img, SIZE_KEY)
    return !size || size === sizeCode
  })
  return shown.length > 0 ? shown : images
}
