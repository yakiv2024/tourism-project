import type { Destination, Region } from './types/destination.js';
import type { Review } from './types/review.js';

export interface DestinationService {
    getDestinations(signal?: AbortSignal): Promise<readonly Destination[]>;
    getDestination(id: string, signal?: AbortSignal): Promise<Destination>;
    getDestinationsByCategory(
        category: Region,
        signal?: AbortSignal,
    ): Promise<readonly Destination[]>;
    searchDestinations(
        query: string,
        signal?: AbortSignal,
    ): Promise<readonly Destination[]>;
    getReviews(destinationId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
