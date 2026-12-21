import { normalize } from './collection.js';
import { buildCatalogParams } from './catalog-params.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isDestination, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }
    return {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
    };
}
export async function requestText(fetchFn, url, init = createRequestInit('GET')) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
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
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseList(text, isItem);
    }
    async function changeDestination(method, id, body, params, signal) {
        const url = buildUrl(baseUrl, `destinations/${encodeURIComponent(id)}`, params);
        try {
            return await requestText(fetchFn, url, createRequestInit(method, body, signal));
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
    }
    return {
        getDestinations(signal) {
            return getList('destinations', {}, isDestination, signal);
        },
        async getDestination(id, signal) {
            const url = buildUrl(baseUrl, `destinations/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            }
            catch (error) {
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
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'destinations', buildCatalogParams(query));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parsePageResponse(text, isDestination);
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        getReviews(destinationId, signal) {
            return getList('reviews', { destinationId }, isReview, signal);
        },
        async createDestination(item, signal) {
            const url = buildUrl(baseUrl, 'destinations');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOne(text, isDestination);
            if (created === null) {
                throw new ParseError();
            }
            return created;
        },
        async updateDestination(id, patch, signal) {
            const text = await changeDestination('PATCH', id, patch, {}, signal);
            const updated = parseOne(text, isDestination);
            if (updated === null) {
                throw new ParseError();
            }
            return updated;
        },
        async deleteDestination(id, signal) {
            await changeDestination('DELETE', id, undefined, { _dependent: 'reviews' }, signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map