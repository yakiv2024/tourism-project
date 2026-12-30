export const SITE_URL = 'https://yakiv2024.github.io/tourism-project/';
export const SITE_NAME = 'Світ Подорожей';
const DESCRIPTION_LIMIT = 155;

export interface PageMeta {
    title: string;
    description: string;
    path: string;
    image: string;
    imageAlt: string;
}

export function toAbsoluteUrl(path: string): string {
    return new URL(path, SITE_URL).href;
}

export function shortenDescription(text: string, limit: number = DESCRIPTION_LIMIT): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= limit) {
        return clean;
    }
    const cut = clean.slice(0, limit);
    const space = cut.lastIndexOf(' ');
    return `${cut.slice(0, space > 0 ? space : limit).replace(/[,;:.\s]+$/, '')}…`;
}

function ensureElement(
    tag: 'meta' | 'link',
    selector: string,
    attributes: Record<string, string>,
): HTMLElement {
    const existing = document.head.querySelector(selector);
    if (existing instanceof HTMLElement) {
        return existing;
    }
    const created = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
        created.setAttribute(name, value);
    }
    document.head.append(created);
    return created;
}

function setMeta(attribute: 'name' | 'property', key: string, value: string): void {
    ensureElement('meta', `meta[${attribute}="${key}"]`, { [attribute]: key }).setAttribute(
        'content',
        value,
    );
}

function setCanonical(url: string): void {
    ensureElement('link', 'link[rel="canonical"]', { rel: 'canonical' }).setAttribute('href', url);
}

export function updatePageMeta(meta: PageMeta): void {
    const url = toAbsoluteUrl(meta.path);
    const image = toAbsoluteUrl(meta.image);
    const description = shortenDescription(meta.description);
    document.title = meta.title;
    setMeta('name', 'description', description);
    setCanonical(url);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', meta.imageAlt);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
}
