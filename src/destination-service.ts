import type { Destination, NewDestination, Region } from './types/destination.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { DestinationPatch } from './types/destination-patch.js';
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
    getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Destination>>;
    getReviews(destinationId: string, signal?: AbortSignal): Promise<readonly Review[]>;
    createDestination(item: NewDestination, signal?: AbortSignal): Promise<Destination>;
    updateDestination(
        id: string,
        patch: DestinationPatch,
        signal?: AbortSignal,
    ): Promise<Destination>;
    deleteDestination(id: string, signal?: AbortSignal): Promise<void>;
}
 