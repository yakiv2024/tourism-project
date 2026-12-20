import { destinations } from './data.js';
import { reviews } from './reviews-data.js';
import { readDataSource } from './config.js';
import { HttpError, NetworkError, NotFoundError, ParseError, ServiceError, isTimeoutError } from './errors.js';
import { buildSearchParams, buildUrl, createHttpService, requestText } from './http-service.js';
import type { FetchFn } from './http-service.js';
import { backoffDelay, isRetryable, retry } from './retry.js';
import { describeError, toListState } from './load-state.js';
 
const BASE = 'http://localhost:3000/';
 
interface Call {
    url: string;
    accept: string | null;
    signal: AbortSignal | null;
}
 
function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status });
}
 
function textResponse(body: string, status = 200): Response {
    return new Response(body, { status });
}
 
function fakeFetch(
    responses: readonly (() => Response)[],
): { fetchFn: FetchFn; calls: () => number; log: readonly Call[] } {
    let count = 0;
    const log: Call[] = [];
    const fetchFn: FetchFn = async (input, init) => {
        const next = responses[Math.min(count, responses.length - 1)];
        count += 1;
        const headers = new Headers(init?.headers);
        log.push({
            url: String(input),
            accept: headers.get('Accept'),
            signal: init?.signal ?? null,
        });
        if (next === undefined) {
            throw new Error('Немає підготовленої відповіді');
        }
        return next();
    };
    return { fetchFn, calls: () => count, log };
}
 
function failingFetch(error: unknown): { fetchFn: FetchFn; calls: () => number } {
    let count = 0;
    const fetchFn: FetchFn = async () => {
        count += 1;
        throw error;
    };
    return { fetchFn, calls: () => count };
}
 
async function captureError(promise: Promise<unknown>): Promise<unknown> {
    try {
        await promise;
        return null;
    } catch (error) {
        return error;
    }
}
 
async function checkClient(): Promise<void> {
    const list = fakeFetch([() => jsonResponse(destinations)]);
    const all = await createHttpService(BASE, list.fetchFn).getDestinations();
    console.assert(all.length === destinations.length, 'список повертає всі напрямки');
    console.assert(list.log[0]?.url === 'http://localhost:3000/destinations', 'адреса списку напрямків');
    console.assert(list.log[0]?.accept === 'application/json', 'запит передає заголовок Accept');
 
    const one = fakeFetch([() => jsonResponse(destinations[0])]);
    const item = await createHttpService(BASE, one.fetchFn).getDestination('kyoto');
    console.assert(item.id === 'kyoto', 'getDestination повертає позицію');
    console.assert(one.log[0]?.url === 'http://localhost:3000/destinations/kyoto', 'адреса одного напрямку');
 
    const missing = fakeFetch([() => jsonResponse({ error: 'Not Found' }, 404)]);
    const notFound = await captureError(createHttpService(BASE, missing.fetchFn).getDestination('x9'));
    console.assert(
        notFound instanceof NotFoundError && notFound.id === 'x9',
        '404 для одного напрямку дає NotFoundError з правильним id',
    );
 
    const other = fakeFetch([() => jsonResponse({}, 404)]);
    const listError = await captureError(createHttpService(BASE, other.fetchFn).getDestinations());
    console.assert(
        listError instanceof HttpError && listError.status === 404 && !(listError instanceof NotFoundError),
        '404 для списку лишається HttpError',
    );
 
    const network = failingFetch(new TypeError('Failed to fetch'));
    const networkError = await captureError(createHttpService(BASE, network.fetchFn).getDestinations());
    console.assert(
        networkError instanceof NetworkError && networkError.cause instanceof TypeError,
        'відсутність відповіді дає NetworkError з TypeError у cause',
    );
 
    const aborted = failingFetch(new DOMException('скасовано', 'AbortError'));
    const abortedError = await captureError(createHttpService(BASE, aborted.fetchFn).getDestinations());
    console.assert(
        abortedError instanceof DOMException && !(abortedError instanceof ServiceError),
        'скасування не загортається в NetworkError',
    );
 
    const notJson = fakeFetch([() => textResponse('<html>')]);
    const parseError = await captureError(createHttpService(BASE, notJson.fetchFn).getDestinations());
    console.assert(
        parseError instanceof ParseError && parseError.cause instanceof SyntaxError,
        'тіло, що не є JSON, дає ParseError з SyntaxError у cause',
    );
 
    const wrongShape = fakeFetch([() => jsonResponse({ id: 'kyoto', title: 5 })]);
    const shapeError = await captureError(createHttpService(BASE, wrongShape.fetchFn).getDestination('kyoto'));
    console.assert(shapeError instanceof ParseError, 'неправильна форма об’єкта дає ParseError');
 
    const broken = fakeFetch([() => jsonResponse([...destinations, { id: 'bad', price: '65' }])]);
    const filtered = await createHttpService(BASE, broken.fetchFn).getDestinations();
    console.assert(filtered.length === destinations.length, 'некоректні елементи списку відкидаються');
 
    const server = fakeFetch([() => jsonResponse({ error: 'Internal Server Error' }, 500)]);
    const serverError = await captureError(createHttpService(BASE, server.fetchFn).getDestinations());
    console.assert(
        serverError instanceof HttpError && serverError.status === 500,
        'код 500 дає HttpError зі статусом 500',
    );
 
    const reviewsFetch = fakeFetch([() => jsonResponse(reviews)]);
    await createHttpService(BASE, reviewsFetch.fetchFn).getReviews('paris');
    const reviewsUrl = new URL(reviewsFetch.log[0]?.url ?? BASE);
    console.assert(
        reviewsUrl.pathname === '/reviews' && reviewsUrl.searchParams.get('destinationId') === 'paris',
        'відгуки відбираються за destinationId',
    );
 
    const category = fakeFetch([() => jsonResponse(destinations)]);
    await createHttpService(BASE, category.fetchFn).getDestinationsByCategory('asia');
    const categoryUrl = new URL(category.log[0]?.url ?? BASE);
    console.assert(categoryUrl.searchParams.get('category') === 'asia', 'відбір за регіоном');
 
    const search = fakeFetch([() => jsonResponse(destinations)]);
    await createHttpService(BASE, search.fetchFn).searchDestinations('Рим');
    const searchUrl = new URL(search.log[0]?.url ?? BASE);
    console.assert(searchUrl.searchParams.get('_where') !== null, 'пошук передає параметр _where');
 
    const signalSource = new AbortController();
    const withSignal = fakeFetch([() => jsonResponse(destinations)]);
    await requestText(withSignal.fetchFn, buildUrl(BASE, 'destinations'), signalSource.signal);
    console.assert(withSignal.log[0]?.signal === signalSource.signal, 'сигнал скасування передається у fetch');
}
 
function checkUrls(): void {
    const withSpace = buildUrl(BASE, `destinations/${encodeURIComponent('a b')}`);
    console.assert(withSpace.pathname === '/destinations/a%20b', 'пробіл в ідентифікаторі кодується');
 
    const plain = buildUrl(BASE, 'destinations', { category: 'asia' });
    console.assert(plain.href === 'http://localhost:3000/destinations?category=asia', 'параметри додаються до адреси');
 
    console.assert(Object.keys(buildSearchParams('')).length === 0, 'порожній пошук без параметрів');
    console.assert(Object.keys(buildSearchParams('   ')).length === 0, 'пошук із пробілів без параметрів');
 
    const params = buildSearchParams('  РИМ ');
    const where: unknown = JSON.parse(params._where ?? 'null');
    console.assert(
        JSON.stringify(where) === JSON.stringify({
            or: [
                { title: { contains: 'рим' } },
                { description: { contains: 'рим' } },
            ],
        }),
        'пошук нормалізується: без пробілів і малими літерами',
    );
}
 
async function checkRetry(): Promise<void> {
    const fast = { attempts: 3, baseDelayMs: 1 };
 
    const recovering = fakeFetch([
        () => jsonResponse({ error: 'Service Unavailable' }, 503),
        () => jsonResponse(destinations),
    ]);
    const service = createHttpService(BASE, recovering.fetchFn);
    const result = await retry(() => service.getDestinations(), fast);
    console.assert(
        result.length === destinations.length && recovering.calls() === 2,
        'після 503 і 200 виконано рівно два виклики fetch',
    );
 
    const notFound = fakeFetch([() => jsonResponse({}, 404)]);
    const notFoundService = createHttpService(BASE, notFound.fetchFn);
    const notFoundError = await captureError(retry(() => notFoundService.getDestination('x9'), fast));
    console.assert(
        notFoundError instanceof NotFoundError && notFound.calls() === 1,
        'для 404 виконано один виклик fetch',
    );
 
    const broken = fakeFetch([() => jsonResponse({ error: 'Internal Server Error' }, 500)]);
    const brokenService = createHttpService(BASE, broken.fetchFn);
    const brokenError = await captureError(retry(() => brokenService.getDestinations(), fast));
    console.assert(
        brokenError instanceof HttpError && broken.calls() === 3,
        'для постійної помилки 500 виконано три виклики fetch',
    );
 
    const offline = failingFetch(new TypeError('Failed to fetch'));
    const offlineService = createHttpService(BASE, offline.fetchFn);
    const offlineError = await captureError(retry(() => offlineService.getDestinations(), fast));
    console.assert(
        offlineError instanceof NetworkError && offline.calls() === 3,
        'відсутність мережі повторюється три рази',
    );
 
    const invalid = fakeFetch([() => textResponse('не json')]);
    const invalidService = createHttpService(BASE, invalid.fetchFn);
    const invalidError = await captureError(retry(() => invalidService.getDestinations(), fast));
    console.assert(
        invalidError instanceof ParseError && invalid.calls() === 1,
        'ParseError не повторюється',
    );
 
    const controller = new AbortController();
    const waiting = fakeFetch([() => jsonResponse({}, 503)]);
    const waitingService = createHttpService(BASE, waiting.fetchFn);
    const pending = captureError(retry(() => waitingService.getDestinations(), {
        attempts: 3,
        baseDelayMs: 10000,
        signal: controller.signal,
    }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    const abortedAt = performance.now();
    controller.abort();
    const abortedError = await pending;
    console.assert(
        abortedError instanceof DOMException && performance.now() - abortedAt < 200 && waiting.calls() === 1,
        'скасування перериває паузу між спробами',
    );
}
 
function checkBackoff(): void {
    console.assert(backoffDelay(1, 500, () => 0) === 250, 'перша пауза: мінімум 250 мс');
    console.assert(backoffDelay(1, 500, () => 1) === 500, 'перша пауза: максимум 500 мс');
    console.assert(backoffDelay(2, 500, () => 0) === 500, 'друга пауза: мінімум 500 мс');
    console.assert(backoffDelay(2, 500, () => 1) === 1000, 'друга пауза: максимум 1000 мс');
    console.assert(backoffDelay(3, 500, () => 0.5) === 1500, 'третя пауза: середина діапазону');
 
    console.assert(!isRetryable(new HttpError(400, '/x')), 'код 400 не повторюється');
    console.assert(!isRetryable(new HttpError(404, '/x')), 'код 404 не повторюється');
    console.assert(isRetryable(new HttpError(429, '/x')), 'код 429 повторюється');
    console.assert(isRetryable(new HttpError(503, '/x')), 'код 503 повторюється');
    console.assert(isRetryable(new NetworkError()), 'NetworkError повторюється');
    console.assert(!isRetryable(new ParseError()), 'ParseError не повторюється');
    console.assert(!isRetryable(new NotFoundError('x9')), 'NotFoundError не повторюється');
 
    const timeout = new DOMException('час вийшов', 'TimeoutError');
    console.assert(isTimeoutError(timeout) && isRetryable(timeout), 'тайм-аут повторюється');
 
    const cancelled = new AbortController();
    cancelled.abort();
    console.assert(
        !isRetryable(new NetworkError(), cancelled.signal),
        'після скасування помилка не повторюється',
    );
    console.assert(
        !isRetryable(new DOMException('скасовано', 'AbortError')),
        'скасування не повторюється',
    );
}
 
function checkStates(): void {
    console.assert(toListState([]).status === 'empty', 'порожній масив дає стан empty');
    const filled = toListState([1, 2]);
    console.assert(filled.status === 'success' && filled.data.length === 2, 'непорожній масив дає стан success');
 
    const notFound = describeError(new NotFoundError('x9'));
    console.assert(
        notFound.message === 'Позицію не знайдено' && !notFound.canRetry,
        'NotFoundError без кнопки повтору',
    );
    const network = describeError(new NetworkError());
    console.assert(network.canRetry && network.message.startsWith('Немає з’єднання'), 'NetworkError з кнопкою повтору');
    const server = describeError(new HttpError(503, '/x'));
    console.assert(server.canRetry && server.message === 'Сервер тимчасово недоступний.', 'код 5xx з кнопкою повтору');
    const parse = describeError(new ParseError());
    console.assert(!parse.canRetry, 'ParseError без кнопки повтору');
    const unknown = describeError('рядок');
    console.assert(unknown.canRetry && unknown.message === 'Не вдалося завантажити дані.', 'невідома помилка');
}
 
function checkDataSource(): void {
    console.assert(readDataSource(new URL('http://localhost:5500/')) === 'api', 'localhost: API');
    console.assert(readDataSource(new URL('http://127.0.0.1:5500/index.html')) === 'api', '127.0.0.1: API');
    console.assert(
        readDataSource(new URL('https://yakiv2024.github.io/tourism-project/')) === 'mock',
        'GitHub Pages: імітація',
    );
    console.assert(
        readDataSource(new URL('http://localhost:5500/?source=mock')) === 'mock',
        'параметр source=mock має пріоритет',
    );
    console.assert(
        readDataSource(new URL('https://yakiv2024.github.io/?source=api')) === 'api',
        'параметр source=api має пріоритет',
    );
    console.assert(
        readDataSource(new URL('http://localhost:5500/?source=other')) === 'api',
        'невідоме значення source ігнорується',
    );
}
 
async function main(): Promise<void> {
    await checkClient();
    checkUrls();
    await checkRetry();
    checkBackoff();
    checkStates();
    checkDataSource();
    console.log('checks.ts: перевірки виконано');
}
 
await main();
 