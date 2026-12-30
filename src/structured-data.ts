import type { Destination } from './types/destination.js';
import { SITE_URL, shortenDescription, toAbsoluteUrl } from './page-meta.js';
 
const JSON_LD_ID = 'destination-json-ld';
 
export function createDestinationJsonLd(item: Destination): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'TouristDestination',
        name: item.title,
        description: shortenDescription(item.description, 300),
        url: toAbsoluteUrl(`details.html?id=${encodeURIComponent(item.id)}`),
        image: toAbsoluteUrl(`images/og/${encodeURIComponent(item.id)}.jpg`),
        isPartOf: {
            '@type': 'WebSite',
            name: 'Світ Подорожей',
            url: SITE_URL,
        },
    };
}
 
export function updateJsonLd(item: Destination): void {
    const existing = document.getElementById(JSON_LD_ID);
    const script = existing instanceof HTMLScriptElement ? existing : document.createElement('script');
    if (script !== existing) {
        script.id = JSON_LD_ID;
        script.type = 'application/ld+json';
        document.head.append(script);
    }
    script.textContent = JSON.stringify(createDestinationJsonLd(item));
}
 