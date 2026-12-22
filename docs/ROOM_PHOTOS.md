# Room photos ("Chọn kích thước tranh")

The size picker on the home page hangs a real photo of the painting in a drawn living room. A painting appears in the
picker only if it has such a photo.

## Adding a photo in the CMS

1. Photograph the painting straight-on, from the front, with the camera square to the wall.
2. Crop to the **outer edge of the frame**: no wall, no floor, no shadow around it.
3. No text, logo or watermark on the photo.
4. Upload it to the product's images and give it a name that contains `front`
   (for example `front`, `coi-nguon-front.jpg`). Case and extension do not matter.

The code picks the first product image whose name (lowercased, without extension) equals or contains `front`.
Such a photo is treated as having the size's own ratio, so keep the crop tight to the frame.

## Fallback

Without a `front` image, `src/lib/room-photos.ts` falls back to `public/room/<product-id>.jpg` (ratio listed in
`ROOM_PHOTOS`; the ratios there are placeholders until the real files are measured). Without either, the painting is
not offered in the picker.

If a photo's ratio is more than 16% away from the chosen size's ratio, it is not stretched: it keeps its own ratio and
is fitted inside the size, never cropped.

The camera page `/preview` (see a painting on your wall) uses the same photo and the same fallback.
