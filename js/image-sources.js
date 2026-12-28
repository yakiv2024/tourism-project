export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = '(width >= 64rem) 20rem, (width >= 40rem) 45vw, 100vw';
export const CARD_IMAGE_WIDTH = 960;
export const CARD_IMAGE_HEIGHT = 640;
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths = IMAGE_WIDTHS) {
    return widths.map((width) => `${buildImagePath(id, width)} ${width}w`).join(', ');
}
export function hasResponsiveImages(id, image) {
    return image === buildImagePath(id, CARD_IMAGE_WIDTH);
}
//# sourceMappingURL=image-sources.js.map