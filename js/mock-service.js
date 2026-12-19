import { destinations } from './data.js';
import { reviews } from './reviews-data.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isDestination, isReview, parseList, parseOne } from './parse.js';
import { parseOptionalNumber } from './form-values.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
export const DEFAULT_SOURCE = { destinations, reviews };
const MAX_DEBUG_DELAY_MS = 60000;
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const delayMs = parseOptionalNumber(params.get('delay') ?? '');
    const failureRate = parseOptionalNumber(params.get('failureRate') ?? '');
    const options = { ...DEFAULT_MOCK_OPTIONS };
    if (delayMs !== null && delayMs >= 0 && delayMs <= MAX_DEBUG_DELAY_MS) {
        options.minDelayMs = delayMs;
        options.maxDelayMs = delayMs;
    }
    if (failureRate !== null && failureRate >= 0 && failureRate <= 1) {
        options.failureRate = failureRate;
    }
    return options;
}
function pickDelay(options) {
    return options.minDelayMs + options.random() * (options.maxDelayMs - options.minDelayMs);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS, source = DEFAULT_SOURCE) {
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
//# sourceMappingURL=mock-service.js.map