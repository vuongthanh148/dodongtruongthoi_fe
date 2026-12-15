// Alt text for product gallery images. The CMS image "name" is a file label ("coi-nguon-127x237-hang-thuong-7tr"),
// so it is never used as alt text: describe the picture by its product and position only.
export function productImageAlt(title: string, index: number, total: number): string {
  return total > 1 ? `${title}, ảnh ${index + 1} trên ${total}` : title
}
