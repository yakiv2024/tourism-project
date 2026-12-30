export const IMAGE_WIDTHS: readonly number[] = [320, 480, 640, 960];
 
export const CARD_SIZES = '(width >= 64rem) 20rem, (width >= 40rem) 45vw, calc(100vw - 4.5rem)';
 
export const CARD_IMAGE_WIDTH = 960;
export const CARD_IMAGE_HEIGHT = 640;
 
export function buildImagePath(id: string, width: number): string {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
 
export function buildSrcset(id: string, widths: readonly number[] = IMAGE_WIDTHS): string {
    return widths.map((width) => `${buildImagePath(id, width)} ${width}w`).join(', ');
}
 
export function hasResponsiveImages(id: string, image: string): boolean {
    return image === buildImagePath(id, CARD_IMAGE_WIDTH);
}
 
export const WIDE_WIDTHS: readonly number[] = [960, 1440];
export const SQUARE_WIDTHS: readonly number[] = [480, 720];
export const WIDE_SIZES = '(width >= 64rem) 32rem, 45vw';
export const SQUARE_SIZES = '100vw';
 
function buildVariantSrcset(id: string, variant: string, widths: readonly number[]): string {
    return widths
        .map((width) => `images/${encodeURIComponent(id)}-${variant}-${width}.webp ${width}w`)
        .join(', ');
}
 
export function buildWideSrcset(id: string): string {
    return buildVariantSrcset(id, 'wide', WIDE_WIDTHS);
}
 
export function buildSquareSrcset(id: string): string {
    return buildVariantSrcset(id, 'square', SQUARE_WIDTHS);
}
 