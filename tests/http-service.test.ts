import { describe, expect, it } from 'vitest';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import {
    buildSearchParams,
    buildUrl,
    createHttpService,
    createRequestInit,
    requestText,
} from '../src/http-service.js';
import type { FetchFn } from '../src/http-service.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { makeDestination, makeNewDestination } from './fixtures.js';

const BASE = 'http://localhost:3000/';

interface RecordedCall {
    url: string;
    init: RequestInit | undefined;
}

function createFakeFetch(...outcomes: (Response | Error)[]): {
    fetchFn: FetchFn;
    calls: RecordedCall[];
} {
    const calls: RecordedCall[] = [];
    const queue = [...outcomes];
    const fetchFn: FetchFn = (input, init) => {
        const url =
            typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        const outcome = queue.shift();
        if (outcome === undefined) {
            return Promise.reject(new Error('Для запиту немає підготовленої відповіді'));
        }
        return outcome instanceof Response ? Promise.resolve(outcome) : Promise.reject(outcome);
    };
    return { fetchFn, calls };
}

function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status });
}

describe('допоміжні функції запиту', () => {
    it('buildUrl додає параметри до адреси', () => {
        const url = buildUrl(BASE, 'destinations', { category: 'asia', _sort: '-price' });
        expect(url.href).toBe('http://localhost:3000/destinations?category=asia&_sort=-price');
    });

    it.each([
        { query: '', expected: {} },
        { query: '   ', expected: {} },
    ])('buildSearchParams(«$query») без умов', ({ query, expected }) => {
        expect(buildSearchParams(query)).toEqual(expected);
    });

    it('buildSearchParams будує умову пошуку за назвою й описом', () => {
        const params = buildSearchParams(' Рим ');
        const parsed: unknown = JSON.parse(params['_where'] ?? 'null');
        expect(parsed).toEqual({
            or: [{ title: { contains: 'рим' } }, { description: { contains: 'рим' } }],
        });
    });

    it('createRequestInit додає Content-Type лише коли є тіло', () => {
        const get = createRequestInit('GET');
        const post = createRequestInit('POST', { a: 1 });
        expect(get.headers).toEqual({ Accept: 'application/json' });
        expect(get.body).toBeUndefined();
        expect(post.headers).toEqual({
            Accept: 'application/json',
            'Content-Type': 'application/json',
        });
        expect(post.body).toBe('{"a":1}');
    });
});

describe('requestText', () => {
    const url = new URL('destinations', BASE);

    it('повертає текст успішної відповіді', async () => {
        const { fetchFn } = createFakeFetch(new Response('[]'));
        await expect(requestText(fetchFn, url)).resolves.toBe('[]');
    });

    it.each([{ status: 404 }, { status: 500 }, { status: 503 }])(
        'статус $status перетворюється на HttpError',
        async ({ status }) => {
            const { fetchFn } = createFakeFetch(new Response('', { status }));
            const run = requestText(fetchFn, url);
            await expect(run).rejects.toThrow(HttpError);
            await expect(run).rejects.toThrow(String(status));
        },
    );

    it('мережева помилка перетворюється на NetworkError із причиною', async () => {
        const cause = new TypeError('Failed to fetch');
        const { fetchFn } = createFakeFetch(cause);
        const error = await requestText(fetchFn, url).catch((reason: unknown) => reason);
        expect(error instanceof NetworkError).toBe(true);
        expect(error instanceof Error ? error.cause : null).toBe(cause);
    });

    it('скасування запиту проходить без перетворення', async () => {
        const abort = new DOMException('Скасовано', 'AbortError');
        const { fetchFn } = createFakeFetch(abort);
        const error = await requestText(fetchFn, url).catch((reason: unknown) => reason);
        expect(error).toBe(abort);
    });
});

describe('читання даних', () => {
    it('getDestination повертає напрямок і запитує потрібну адресу', async () => {
        const { fetchFn, calls } = createFakeFetch(json(makeDestination({ id: 'new york' })));
        const item = await createHttpService(BASE, fetchFn).getDestination('new york');
        expect(item.id).toBe('new york');
        expect(calls[0]?.url).toBe('http://localhost:3000/destinations/new%20york');
    });

    it('getDestination перетворює 404 на NotFoundError', async () => {
        const { fetchFn } = createFakeFetch(new Response('{}', { status: 404 }));
        const run = createHttpService(BASE, fetchFn).getDestination('x');
        await expect(run).rejects.toThrow(NotFoundError);
    });

    it('getDestination кидає ParseError, коли тіло має неправильний вигляд', async () => {
        const { fetchFn } = createFakeFetch(json({ id: 'x' }));
        const run = createHttpService(BASE, fetchFn).getDestination('x');
        await expect(run).rejects.toThrow(ParseError);
    });

    it('getDestination кидає ParseError, коли тіло не є JSON', async () => {
        const { fetchFn } = createFakeFetch(new Response('<html>'));
        const run = createHttpService(BASE, fetchFn).getDestination('x');
        await expect(run).rejects.toThrow(ParseError);
    });

    it('getDestinations відкидає пошкоджені елементи', async () => {
        const { fetchFn } = createFakeFetch(json([makeDestination({ id: 'a' }), { id: 'b' }]));
        const items = await createHttpService(BASE, fetchFn).getDestinations();
        expect(items.map((item) => item.id)).toEqual(['a']);
    });

    it('getPage розбирає відповідь із пагінацією', async () => {
        const body = {
            data: [makeDestination({ id: 'a' })],
            prev: 1,
            next: null,
            pages: 2,
            items: 8,
        };
        const { fetchFn, calls } = createFakeFetch(json(body));
        const page = await createHttpService(BASE, fetchFn).getPage({ ...DEFAULT_QUERY, page: 2 });
        expect(page.page).toBe(2);
        expect(page.pages).toBe(2);
        expect(page.total).toBe(8);
        expect(calls[0]?.url).toContain('_page=2');
        expect(calls[0]?.url).toContain('_per_page=6');
    });

    it('getPage кидає ParseError для відповіді без пагінації', async () => {
        const { fetchFn } = createFakeFetch(json([]));
        const run = createHttpService(BASE, fetchFn).getPage(DEFAULT_QUERY);
        await expect(run).rejects.toThrow(ParseError);
    });

    it('помилка сервера 503 доходить до викликача як HttpError', async () => {
        const { fetchFn } = createFakeFetch(new Response('', { status: 503 }));
        const run = createHttpService(BASE, fetchFn).getDestinations();
        await expect(run).rejects.toThrow(HttpError);
    });
});

describe('зміна даних', () => {
    it('createDestination надсилає POST з тілом JSON', async () => {
        const created = makeDestination({ id: 'new' });
        const { fetchFn, calls } = createFakeFetch(json(created, 201));
        const item = await createHttpService(BASE, fetchFn).createDestination(makeNewDestination());
        expect(item.id).toBe('new');
        expect(calls[0]?.init?.method).toBe('POST');
        expect(calls[0]?.init?.body).toBe(JSON.stringify(makeNewDestination()));
    });

    it('updateDestination надсилає PATCH і перетворює 404 на NotFoundError', async () => {
        const { fetchFn, calls } = createFakeFetch(new Response('{}', { status: 404 }));
        const run = createHttpService(BASE, fetchFn).updateDestination('x', { price: 5 });
        await expect(run).rejects.toThrow(NotFoundError);
        expect(calls[0]?.init?.method).toBe('PATCH');
    });

    it('deleteDestination видаляє разом із відгуками', async () => {
        const { fetchFn, calls } = createFakeFetch(new Response('{}'));
        await createHttpService(BASE, fetchFn).deleteDestination('rome');
        expect(calls[0]?.init?.method).toBe('DELETE');
        expect(calls[0]?.url).toBe('http://localhost:3000/destinations/rome?_dependent=reviews');
    });
});
