export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = '(width >= 64rem) 20rem, (width >= 40rem) 45vw, calc(100vw - 4.5rem)';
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
export const WIDE_WIDTHS = [960, 1440];
export const SQUARE_WIDTHS = [480, 720];
export const WIDE_SIZES = '(width >= 64rem) 32rem, 45vw';
export const SQUARE_SIZES = '100vw';
function buildVariantSrcset(id, variant, widths) {
    return widths
        .map((width) => `images/${encodeURIComponent(id)}-${variant}-${width}.webp ${width}w`)
        .join(', ');
}
export function buildWideSrcset(id) {
    return buildVariantSrcset(id, 'wide', WIDE_WIDTHS);
}
export function buildSquareSrcset(id) {
    return buildVariantSrcset(id, 'square', SQUARE_WIDTHS);
}
//# sourceMappingURL=image-sources.js.map