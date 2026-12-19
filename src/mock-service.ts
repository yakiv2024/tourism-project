import type { Destination } from './types/destination.js';
import type { Review } from './types/review.js';
import type { DestinationService } from './destination-service.js';
import { destinations } from './data.js';
import { reviews } from './reviews-data.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isDestination, isReview, parseList, parseOne } from './parse.js';
import { parseOptionalNumber } from './form-values.js';
 
export interface MockOptions {
    minDelayMs: number;
    maxDelayMs: number;
    failureRate: number;
    random: () => number;
}
 
export const DEFAULT_MOCK_OPTIONS: MockOptions = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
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
 
async function respond(
    body: unknown,
    options: MockOptions,
    signal?: AbortSignal,
): Promise<string> {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
 
export function createMockService(
    options: MockOptions = DEFAULT_MOCK_OPTIONS,
    source: MockSource = DEFAULT_SOURCE,
): DestinationService {
    return {
        async getDestinations(signal) {
            return parseList(await respond(source.destinations, options, signal), isDestination);
        },
        async getDestination(id, signal) {
            const found = findById(source.destinations, id);
            const json = await respond(found ?? null, options, signal);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            const item = parseOne(json, isDestination);
            if (item === null) {
                throw new ServiceError('Відповідь сервісу має неправильний формат');
            }
            return item;
        },
        async getDestinationsByCategory(category, signal) {
            const body = filterByCategory(source.destinations, category);
            return parseList(await respond(body, options, signal), isDestination);
        },
        async searchDestinations(query, signal) {
            const body = filterByQuery(source.destinations, query);
            return parseList(await respond(body, options, signal), isDestination);
        },
        async getReviews(destinationId, signal) {
            const body = source.reviews.filter((review) => review.destinationId === destinationId);
            return parseList(await respond(body, options, signal), isReview);
        },
    };
}
 