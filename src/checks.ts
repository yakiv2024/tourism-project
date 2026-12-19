import { destinations } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError, isAbortError } from './errors.js';
import { isRating } from './guards.js';
import { isDestination, isReview, parseList, parseOne } from './parse.js';
import { DEFAULT_SOURCE, createMockService } from './mock-service.js';
import type { MockOptions } from './mock-service.js';

async function captureError(promise: Promise<unknown>): Promise<unknown> {
    try {
        await promise;
        return null;
    } catch (error) {
        return error;
    }
}

async function checkDelay(): Promise<void> {
    const started = performance.now();
    await delay(60);
    console.assert(performance.now() - started >= 50, 'delay чекає вказаний час');

    const before = new AbortController();
    before.abort();
    const beforeError = await captureError(delay(1000, before.signal));
    console.assert(
        isAbortError(beforeError) && beforeError instanceof DOMException && beforeError.name === 'AbortError',
        'delay відхиляється одразу, якщо сигнал уже скасовано',
    );

    const during = new AbortController();
    const waiting = captureError(delay(1000, during.signal));
    const abortedAt = performance.now();
    during.abort();
    const duringError = await waiting;
    console.assert(
        isAbortError(duringError) && performance.now() - abortedAt < 100,
        'delay відхиляється під час очікування без очікування таймера',
    );

    const timeoutError = await captureError(delay(1000, AbortSignal.timeout(30)));
    console.assert(
        timeoutError instanceof DOMException && timeoutError.name === 'TimeoutError',
        'delay з AbortSignal.timeout відхиляється з TimeoutError',
    );
}

function checkErrors(): void {
    const missing = new NotFoundError('x9');
    console.assert(missing instanceof ServiceError && missing.id === 'x9', 'NotFoundError є ServiceError з id');
    console.assert(missing.name === 'NotFoundError', 'NotFoundError має власне ім’я');
    const wrapped = new ServiceError('збій', { cause: missing });
    console.assert(wrapped.cause === missing, 'ServiceError зберігає cause');
    console.assert(!isAbortError(new Error('звичайна помилка')), 'звичайна помилка не є скасуванням');
}

function checkParse(): void {
    console.assert(destinations.every(isDestination), 'усі напрямки модуля даних проходять isDestination');
    const valid = JSON.stringify(destinations);
    console.assert(parseList(valid, isDestination).length === destinations.length, 'parseList повертає всі коректні елементи');

    const broken = JSON.stringify([destinations[0], { id: 'x' }, 42, null, destinations[1]]);
    console.assert(parseList(broken, isDestination).length === 2, 'parseList відкидає некоректні елементи');
    console.assert(parseList('{"id":"kyoto"}', isDestination).length === 0, 'parseList повертає порожній масив для не-масиву');

    const first = destinations[0];
    console.assert(first !== undefined && parseOne(JSON.stringify(first), isDestination)?.id === first.id, 'parseOne розбирає один об’єкт');
    console.assert(parseOne('null', isDestination) === null, 'parseOne повертає null для некоректного об’єкта');

    const badClimate = JSON.stringify({ ...first, climate: [{ month: 'Січень', temperature: 'холодно', precipitation: 1 }] });
    console.assert(parseOne(badClimate, isDestination) === null, 'isDestination перевіряє вкладений масив climate');
    const badCategory = JSON.stringify({ ...first, category: 'antarctica' });
    console.assert(parseOne(badCategory, isDestination) === null, 'isDestination відхиляє невідомий регіон');

    const review = { id: 'r1', destinationId: 'kyoto', author: 'Ірина', rating: 5, text: 'Чудово', date: '2026-03-20' };
    console.assert(isReview(review), 'isReview приймає коректний відгук');
    console.assert(!isReview({ ...review, rating: 6 }), 'isReview відхиляє оцінку поза діапазоном');
    console.assert(!isRating(0) && isRating(3), 'isRating перевіряє діапазон від 1 до 5');

    const syntaxError = (() => {
        try {
            parseList('{не json', isDestination);
            return null;
        } catch (error) {
            return error;
        }
    })();
    console.assert(syntaxError instanceof ServiceError && syntaxError.cause instanceof SyntaxError, 'некоректний JSON дає ServiceError з cause');
}

const FAST: MockOptions = { minDelayMs: 5, maxDelayMs: 5, failureRate: 0, random: () => 0.5 };

async function checkService(): Promise<void> {
    const service = createMockService(FAST);
    const all = await service.getDestinations();
    console.assert(all.length === destinations.length, 'сервіс повертає всі напрямки');

    const kyoto = await service.getDestination('kyoto');
    console.assert(kyoto.title === 'Кіото, Японія', 'getDestination повертає напрямок за id');

    const missing = await captureError(service.getDestination('x9'));
    console.assert(missing instanceof NotFoundError && missing.id === 'x9', 'getDestination для неіснуючого id відхиляється з NotFoundError');

    const failing = createMockService({ ...FAST, failureRate: 1 });
    const failure = await captureError(failing.getDestinations());
    console.assert(failure instanceof ServiceError && !(failure instanceof NotFoundError), 'failureRate 1 дає ServiceError, але не NotFoundError');

    const failureOnMissing = await captureError(failing.getDestination('x9'));
    console.assert(!(failureOnMissing instanceof NotFoundError), 'збій має пріоритет над NotFoundError');

    const europe = await service.getDestinationsByCategory('europe');
    console.assert(europe.length > 0 && europe.every((item) => item.category === 'europe'), 'getDestinationsByCategory повертає лише вибраний регіон');

    const found = await service.searchDestinations('кіото');
    console.assert(found.length === 1 && found[0]?.id === 'kyoto', 'searchDestinations шукає за назвою');
    const byDescription = await service.searchDestinations('гейш');
    console.assert(byDescription.some((item) => item.id === 'kyoto'), 'searchDestinations шукає за описом');
    console.assert((await service.searchDestinations('')).length === all.length, 'порожній запит повертає всі напрямки');

    const kyotoReviews = await service.getReviews('kyoto');
    console.assert(kyotoReviews.length === 2 && kyotoReviews.every((review) => review.destinationId === 'kyoto'), 'getReviews повертає відгуки лише цього напрямку');
    console.assert((await service.getReviews('gdansk')).length === 0, 'для напрямку без відгуків повертається порожній масив');
    console.assert(DEFAULT_SOURCE.reviews.length >= 6, 'у даних щонайменше шість відгуків');

    const controller = new AbortController();
    const pending = captureError(createMockService({ ...FAST, minDelayMs: 500, maxDelayMs: 500 }).getDestinations(controller.signal));
    controller.abort();
    console.assert(isAbortError(await pending), 'запит до сервісу можна скасувати');
}

async function main(): Promise<void> {
    await checkDelay();
    checkErrors();
    checkParse();
    await checkService();
    console.log('checks.ts: перевірки виконано');
}

await main();
