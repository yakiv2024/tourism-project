import { describe, expect, it } from 'vitest';
import {
    HttpError,
    NetworkError,
    NotFoundError,
    ParseError,
    ServiceError,
    isAbortError,
    isTimeoutError,
} from '../src/errors.js';

describe('класи помилок', () => {
    it('усі успадковують ServiceError і мають власну назву', () => {
        const errors = [
            new NotFoundError('rome'),
            new HttpError(503, '/destinations'),
            new NetworkError(),
            new ParseError(),
        ];
        for (const error of errors) {
            expect(error instanceof ServiceError).toBe(true);
            expect(error instanceof Error).toBe(true);
        }
        expect(errors.map((error) => error.name)).toEqual([
            'NotFoundError',
            'HttpError',
            'NetworkError',
            'ParseError',
        ]);
    });

    it('HttpError зберігає статус, а NotFoundError – ідентифікатор', () => {
        expect(new HttpError(503, '/x').status).toBe(503);
        expect(new NotFoundError('rome').id).toBe('rome');
    });

    it('NetworkError зберігає першопричину', () => {
        const cause = new TypeError('Failed to fetch');
        expect(new NetworkError({ cause }).cause).toBe(cause);
    });
});

describe('isAbortError і isTimeoutError', () => {
    it.each([
        { error: new DOMException('x', 'AbortError'), abort: true, timeout: false },
        { error: new DOMException('x', 'TimeoutError'), abort: true, timeout: true },
        { error: new DOMException('x', 'SyntaxError'), abort: false, timeout: false },
        { error: new Error('AbortError'), abort: false, timeout: false },
        { error: 'AbortError', abort: false, timeout: false },
    ])('$error', ({ error, abort, timeout }) => {
        expect(isAbortError(error)).toBe(abort);
        expect(isTimeoutError(error)).toBe(timeout);
    });
});
