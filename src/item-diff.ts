import type { Destination, NewDestination } from './types/destination.js';
import type { DestinationPatch } from './types/destination-patch.js';
 
export const EDITABLE_FIELDS = [
    'title',
    'category',
    'price',
    'addedAt',
    'bestMonth',
    'bestMonths',
    'inStock',
    'itemCode',
    'image',
    'imageSmall',
    'imageAlt',
    'description',
] as const satisfies readonly (keyof NewDestination)[];
 
function copyField<K extends keyof NewDestination>(
    patch: DestinationPatch,
    source: NewDestination,
    key: K,
): void {
    patch[key] = source[key];
}
 
export function isSameValue(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}
 
export function diffItem(original: Destination, edited: NewDestination): DestinationPatch {
    const patch: DestinationPatch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(patch, edited, key);
        }
    }
    return patch;
}
 
export function isEmptyPatch(patch: DestinationPatch): boolean {
    return Object.keys(patch).length === 0;
}
 