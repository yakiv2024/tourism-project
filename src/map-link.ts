import { toSafeUrl } from './safe-url.js';

export function createMapLink(
    mapUrl: string | undefined,
    base: string,
    label: string,
): HTMLAnchorElement | null {
    if (mapUrl === undefined) {
        return null;
    }
    const href = toSafeUrl(mapUrl, base);
    if (href === null) {
        return null;
    }
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
}
