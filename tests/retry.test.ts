import { describe, expect, it } from 'vitest';
import { delay } from '../src/delay.js';
import { HttpError, NetworkError } from '../src/errors.js';
import { backoffDelay, isRetryable, retry } from '../src/retry.js';

interface RetryCase {
    name: string;
    error: unknown;
    expected: boolean;
}

const retryCases: RetryCase[] = [
    { name: 'мережева помилка', error: new NetworkError(), expected: true },
    { name: 'відповідь 503', error: new HttpError(503, '/x'), expected: true },
    { name: 'відповідь 500', error: new HttpError(500, '/x'), expected: true },
    { name: 'відповідь 429', error: new HttpError(429, '/x'), expected: true },
    { name: 'відповідь 404', error: new HttpError(404, '/x'), expected: false },
    { name: 'відповідь 400', error: new HttpError(400, '/x'), expected: false },
    { name: 'тайм-аут', error: new DOMException('x', 'TimeoutError'), expected: true },
    { name: 'скасування', error: new DOMException('x', 'AbortError'), expected: false },
    { name: 'звичайна помилка', error: new Error('x'), expected: false },
];

describe('isRetryable', () => {
    it.each(retryCases)('$name → $expected', ({ error, expected }) => {
        expect(isRetryable(error)).toBe(expected);
    });

    it('не повторює, коли запит уже скасовано', () => {
        const controller = new AbortController();
        controller.abort();
        expect(isRetryable(new NetworkError(), controller.signal)).toBe(false);
    });
});

describe('backoffDelay', () => {
    it.each([
        { attempt: 1, random: 0, expected: 250 },
        { attempt: 1, random: 1, expected: 500 },
        { attempt: 2, random: 0, expected: 500 },
        { attempt: 3, random: 1, expected: 2000 },
    ])('спроба $attempt, випадкове $random → $expected мс', ({ attempt, random, expected }) => {
        expect(backoffDelay(attempt, 500, () => random)).toBe(expected);
    });
});

describe('retry', () => {
    const options = { attempts: 3, baseDelayMs: 1, random: () => 0 };

    it('повертає результат без повторів, якщо перша спроба вдала', async () => {
        let calls = 0;
        const result = await retry(() => {
            calls += 1;
            return Promise.resolve('готово');
        }, options);
        expect(result).toBe('готово');
        expect(calls).toBe(1);
    });

    it('після двох відповідей 503 вдається з третьої спроби', async () => {
        const attempts: number[] = [];
        const result = await retry((attempt) => {
            attempts.push(attempt);
            return attempt < 3
                ? Promise.reject(new HttpError(503, '/destinations'))
                : Promise.resolve('успіх');
        }, options);
        expect(result).toBe('успіх');
        expect(attempts).toEqual([1, 2, 3]);
    });

    it('не повторює помилку 404', async () => {
        let calls = 0;
        const run = retry(() => {
            calls += 1;
            return Promise.reject(new HttpError(404, '/destinations/x'));
        }, options);
        await expect(run).rejects.toThrow(HttpError);
        expect(calls).toBe(1);
    });

    it('після вичерпання спроб кидає останню помилку', async () => {
        let calls = 0;
        const run = retry(() => {
            calls += 1;
            return Promise.reject(new NetworkError());
        }, options);
        await expect(run).rejects.toThrow(NetworkError);
        expect(calls).toBe(3);
    });
});

describe('delay', () => {
    it('завершується після очікування', async () => {
        await expect(delay(1)).resolves.toBeUndefined();
    });

    it('відхиляється, якщо сигнал уже скасовано', async () => {
        const controller = new AbortController();
        controller.abort();
        await expect(delay(50, controller.signal)).rejects.toThrow();
    });

    it('відхиляється з AbortError, якщо скасувати під час очікування', async () => {
        const controller = new AbortController();
        const waiting = delay(1000, controller.signal);
        controller.abort();
        await expect(waiting).rejects.toThrow();
    });
});
