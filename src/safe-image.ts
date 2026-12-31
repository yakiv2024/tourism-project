import { toSafeUrl } from './safe-url.js';

export function setImageSource(image: HTMLImageElement, value: string): void {
    const safe = toSafeUrl(value, document.baseURI);
    if (safe === null) {
        image.removeAttribute('src');
        return;
    }
    image.src = safe;
}
