import type { Destination } from './types/destination.js';
import type { Review } from './types/review.js';
import type { DestinationService } from './destination-service.js';

export const RELATED_LIMIT = 3;

export interface DetailsData {
    item: Destination;
    reviews: readonly Review[] | null;
    related: readonly Destination[];
}

export function isSimilarBudget(base: number, other: number): boolean {
    return Math.abs(other - base) * 10 <= base * 3;
}

export function selectRelated(
    item: Destination,
    candidates: readonly Destination[],
): readonly Destination[] {
    return candidates
        .filter(
            (other) =>
                other.id !== item.id &&
                other.category === item.category &&
                isSimilarBudget(item.price, other.price),
        )
        .slice(0, RELATED_LIMIT);
}

export async function loadDetails(
    service: DestinationService,
    id: string,
    signal?: AbortSignal,
): Promise<DetailsData> {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getDestination(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameCategory = await service.getDestinationsByCategory(item.category, signal);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: selectRelated(item, sameCategory),
    };
}
