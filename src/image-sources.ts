export const IMAGE_WIDTHS: readonly number[] = [320, 480, 640, 960];
 
export const CARD_SIZES = '(width >= 64rem) 20rem, (width >= 40rem) 45vw, 100vw';
 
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
 