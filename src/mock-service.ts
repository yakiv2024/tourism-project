import type { Destination } from './types/destination.js';
import type { Review } from './types/review.js';
import type { DestinationService } from './destination-service.js';
import { PER_PAGE } from './types/catalog-query.js';
import { destinations } from './data.js';
import { reviews } from './reviews-data.js';
import { applyFilters, filterByCategory, filterByQuery, findById } from './collection.js';
import { paginate, toPageEnvelope } from './paginate.js';
import { delay } from './delay.js';
import { HttpError, NotFoundError, ParseError } from './errors.js';
import { isDestination, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { parseOptionalNumber } from './form-values.js';
 
export interface MockOptions {
    minDelayMs: number;
    maxDelayMs: number;
    failureRate: number;
    random: () => number;
    createId: () => string;
}
 
export const DEFAULT_MOCK_OPTIONS: MockOptions = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    createId: () => crypto.randomUUID(),
};
 
export interface MockSource {
    destinations: readonly Destination[];
    reviews: readonly Review[];
}
 
export const DEFAULT_SOURCE: MockSource = { destinations, reviews };
 
const MAX_DEBUG_DELAY_MS = 60000;
 
export function readMockOptions(search: string): MockOptions {
    const params = new URLSearchParams(search);
    const delayMs = parseOptionalNumber(params.get('delay') ?? '');
    const failureRate = parseOptionalNumber(params.get('failureRate') ?? '');
    const options: MockOptions = { ...DEFAULT_MOCK_OPTIONS };
    if (delayMs !== null && delayMs >= 0 && delayMs <= MAX_DEBUG_DELAY_MS) {
        options.minDelayMs = delayMs;
        options.maxDelayMs = delayMs;
    }
    if (failureRate !== null && failureRate >= 0 && failureRate <= 1) {
        options.failureRate = failureRate;
    }
    return options;
}
 
function pickDelay(options: MockOptions): number {
    return options.minDelayMs + options.random() * (options.maxDelayMs - options.minDelayMs);
}
 
async function settle(options: MockOptions, signal?: AbortSignal): Promise<void> {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new HttpError(503, 'mock');
    }
}
 
async function respond(
    body: unknown,
    options: MockOptions,
    signal?: AbortSignal,
): Promise<string> {
    await settle(options, signal);
    return JSON.stringify(body);
}
 
export function createMockService(
    options: MockOptions = DEFAULT_MOCK_OPTIONS,
    source: MockSource = DEFAULT_SOURCE,
): DestinationService {
    let items: readonly Destination[] = [...source.destinations];
    let reviewList: readonly Review[] = [...source.reviews];
 
    function requireDestination(id: string): Destination {
        const found = findById(items, id);
        if (found === undefined) {
            throw new NotFoundError(id);
        }
        return found;
    }
 
    return {
        async getDestinations(signal) {
            return parseList(await respond(items, options, signal), isDestination);
        },
        async getDestination(id, signal) {
            const found = findById(items, id);
            const json = await respond(found ?? null, options, signal);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            const item = parseOne(json, isDestination);
            if (item === null) {
                throw new ParseError();
            }
            return item;
        },
        async getDestinationsByCategory(category, signal) {
            const body = filterByCategory(items, category);
            return parseList(await respond(body, options, signal), isDestination);
        },
        async searchDestinations(query, signal) {
            const body = filterByQuery(items, query);
            return parseList(await respond(body, options, signal), isDestination);
        },
        async getPage(query, signal) {
            const page = paginate(applyFilters(items, query), query.page, PER_PAGE);
            const json = await respond(toPageEnvelope(page), options, signal);
            const result = parsePageResponse(json, isDestination);
            if (result === null) {
                throw new ParseError();
            }
            return result;
        },
        async getReviews(destinationId, signal) {
            const body = reviewList.filter((review) => review.destinationId === destinationId);
            return parseList(await respond(body, options, signal), isReview);
        },
        async createDestination(item, signal) {
            const created = { ...item, id: options.createId() };
            const json = await respond(created, options, signal);
            items = [...items, created];
            const result = parseOne(json, isDestination);
            if (result === null) {
                throw new ParseError();
            }
            return result;
        },
        async updateDestination(id, patch, signal) {
            await settle(options, signal);
            const merged = { ...requireDestination(id), ...patch, id };
            const result = parseOne(JSON.stringify(merged), isDestination);
            if (result === null) {
                throw new ParseError();
            }
            items = items.map((item) => (item.id === id ? result : item));
            return result;
        },
        async deleteDestination(id, signal) {
            await settle(options, signal);
            requireDestination(id);
            items = items.filter((item) => item.id !== id);
            reviewList = reviewList.filter((review) => review.destinationId !== id);
        },
    };
}
 