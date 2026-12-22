# Photos for "Chọn kích thước tranh"

The size picker on the home page and the camera page `/preview` show a straight-on photo of the painting.

## Adding one in the CMS

Open the painting in `/admin/products`, section **Ảnh theo kích thước**: one slot per size.

1. Photograph the painting from the front, with the camera square to the wall.
2. Crop to the **outer edge of the frame**: no wall, no floor, no text or phone number.
3. Press **Thêm ảnh** (or **Đổi ảnh**) under the size. It is saved at once.

The photo is taken to have the proportions of its size, so keep the crop tight to the frame.

## How it is stored

A slot photo is an ordinary product image with two labels (attrs): `view=front` and `size=<size code>`
(`src/lib/front-photo.ts`). The product page shows it only while that size is selected.

## Which photo is used for a size

1. The photo in that size's slot.
2. A product image without a size whose name contains `front`.
3. `public/room/<product-id>.jpg`, with its real proportions in `src/lib/room-photos.ts`.

A painting with none of these is not offered. A photo whose proportions differ more than 16% from the size is not
stretched: it is fitted inside the size, never cropped.
