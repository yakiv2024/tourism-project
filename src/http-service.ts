import type { DestinationService } from './destination-service.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isDestination, isReview, parseList, parseOne } from './parse.js';
 
export type FetchFn = typeof fetch;
 
export function buildUrl(
    baseUrl: string,
    path: string,
    params: Record<string, string> = {},
): URL {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
 
export function buildSearchParams(query: string): Record<string, string> {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}
 
export async function requestText(
    fetchFn: FetchFn,
    url: URL,
    signal?: AbortSignal,
): Promise<string> {
    let response: Response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
    } catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
 
export function createHttpService(
    baseUrl: string,
    fetchFn: FetchFn = fetch,
): DestinationService {
    async function getList<T>(
        path: string,
        params: Record<string, string>,
        isItem: (value: unknown) => value is T,
        signal?: AbortSignal,
    ): Promise<T[]> {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal);
        return parseList(text, isItem);
    }
 
    return {
        getDestinations(signal) {
            return getList('destinations', {}, isDestination, signal);
        },
        async getDestination(id, signal) {
            const url = buildUrl(baseUrl, `destinations/${encodeURIComponent(id)}`);
            let text: string;
            try {
                text = await requestText(fetchFn, url, signal);
            } catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const item = parseOne(text, isDestination);
            if (item === null) {
                throw new ParseError();
            }
            return item;
        },
        getDestinationsByCategory(category, signal) {
            return getList('destinations', { category }, isDestination, signal);
        },
        searchDestinations(query, signal) {
            return getList('destinations', buildSearchParams(query), isDestination, signal);
        },
        getReviews(destinationId, signal) {
            return getList('reviews', { destinationId }, isReview, signal);
        },
    };
}
 