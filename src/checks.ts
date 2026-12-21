import type { Destination, NewDestination } from './types/destination.js';
import type { CatalogQuery } from './types/catalog-query.js';
import { DEFAULT_QUERY, PER_PAGE } from './types/catalog-query.js';
import { destinations } from './data.js';
import { reviews } from './reviews-data.js';
import { HttpError, NotFoundError, ParseError } from './errors.js';
import { buildCatalogParams, buildWhere } from './catalog-params.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { createHttpService } from './http-service.js';
import type { FetchFn } from './http-service.js';
import { EDITABLE_FIELDS, diffItem, isEmptyPatch } from './item-diff.js';
import { createMockService } from './mock-service.js';
import { readNotice } from './notice.js';
import { paginate, toPageEnvelope } from './paginate.js';
import { isDestination, parsePageResponse } from './parse.js';
 
const BASE = 'http://localhost:3000/';
 
interface Call {
    method: string;
    url: string;
    body: string | null;
    contentType: string | null;
}
 
function recordingFetch(
    respond: () => Response,
): { fetchFn: FetchFn; calls: Call[] } {
    const calls: Call[] = [];
    const fetchFn: FetchFn = async (input, init) => {
        const headers = new Headers(init?.headers);
        const body = init?.body;
        calls.push({
            method: init?.method ?? 'GET',
            url: String(input),
            body: typeof body === 'string' ? body : null,
            contentType: headers.get('Content-Type'),
        });
        return respond();
    };
    return { fetchFn, calls };
}
 
function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status });
}
 
async function captureError(promise: Promise<unknown>): Promise<unknown> {
    try {
        await promise;
        return null;
    } catch (error) {
        return error;
    }
}
 
function firstDestination(): Destination {
    const first = destinations[0];
    if (first === undefined) {
        throw new Error('Немає даних');
    }
    return first;
}
 
function toNew(item: Destination): NewDestination {
    const { id: _id, ...rest } = item;
    return rest;
}
 
const FAST = {
    minDelayMs: 0,
    maxDelayMs: 0,
    failureRate: 0,
    random: () => 0.5,
    createId: () => 'new-id',
};
 
async function checkClientMutations(): Promise<void> {
    const original = firstDestination();
    const draft = toNew(original);
 
    const post = recordingFetch(() => json({ ...draft, id: 'server-id' }, 201));
    const created = await createHttpService(BASE, post.fetchFn).createDestination(draft);
    console.assert(post.calls[0]?.method === 'POST', 'створення надсилає POST');
    console.assert(post.calls[0]?.url === 'http://localhost:3000/destinations', 'POST іде на колекцію');
    console.assert(post.calls[0]?.contentType === 'application/json', 'POST має Content-Type');
    console.assert(!(post.calls[0]?.body ?? '').includes('"id"'), 'тіло POST без id');
    console.assert(created.id === 'server-id', 'ідентифікатор береться з відповіді сервера');
 
    const patch = recordingFetch(() => json({ ...original, price: 99 }));
    const updated = await createHttpService(BASE, patch.fetchFn).updateDestination(original.id, { price: 99 });
    console.assert(patch.calls[0]?.method === 'PATCH', 'оновлення надсилає PATCH');
    console.assert(patch.calls[0]?.body === '{"price":99}', 'PATCH містить лише змінене поле');
    console.assert(updated.price === 99, 'оновлений напрямок береться з відповіді');
 
    const remove = recordingFetch(() => json(original));
    await createHttpService(BASE, remove.fetchFn).deleteDestination(original.id);
    console.assert(remove.calls[0]?.method === 'DELETE', 'видалення надсилає DELETE');
    console.assert(remove.calls[0]?.body === null, 'DELETE без тіла');
    console.assert(remove.calls[0]?.contentType === null, 'DELETE без Content-Type');
    console.assert(remove.calls[0]?.url.includes('_dependent=reviews') === true, 'DELETE видаляє залежні відгуки');
 
    const missing = recordingFetch(() => json({ error: 'Not Found' }, 404));
    const error = await captureError(
        createHttpService(BASE, missing.fetchFn).updateDestination('x9', { price: 1 }),
    );
    console.assert(error instanceof NotFoundError, '404 під час PATCH дає NotFoundError');
    const failed = await captureError(
        createHttpService(BASE, recordingFetch(() => json({}, 500)).fetchFn).deleteDestination('x'),
    );
    console.assert(failed instanceof HttpError && failed.status === 500, '500 дає HttpError');
}
 
function checkQuery(): void {
    const bad = readCatalogQuery(new URLSearchParams('category=juice&sort=random&page=-3'));
    console.assert(bad.category === 'all' && bad.sort === 'title-asc' && bad.page === 1, 'неприпустимі параметри замінюються типовими');
    console.assert(readCatalogQuery(new URLSearchParams('page=abc')).page === 1, 'нечислова сторінка дає 1');
    console.assert(readCatalogQuery(new URLSearchParams('page=0')).page === 1, 'нульова сторінка дає 1');
    console.assert(readCatalogQuery(new URLSearchParams('page=2.5')).page === 1, 'дробова сторінка дає 1');
    const good = readCatalogQuery(new URLSearchParams('query=рим&category=europe&sort=price-desc&page=2'));
    console.assert(good.query === 'рим' && good.category === 'europe' && good.page === 2, 'правильні параметри читаються');
    console.assert(writeCatalogQuery(DEFAULT_QUERY) === '', 'типовий стан дає порожній рядок');
    console.assert(readCatalogQuery(new URLSearchParams(writeCatalogQuery(good))).sort === 'price-desc', 'запис і читання взаємно обернені');
 
    const query: CatalogQuery = { ...DEFAULT_QUERY, category: 'asia', query: 'Кіото', sort: 'price-desc', page: 2 };
    const params = buildCatalogParams(query);
    console.assert(params['_sort'] === '-price' && params['_page'] === '2', 'параметри сортування й сторінки');
    console.assert(params['_per_page'] === String(PER_PAGE), 'розмір сторінки');
    const where = params['_where'] ?? '';
    console.assert(where.includes('"category":{"eq":"asia"}'), 'умова містить регіон');
    console.assert(where.includes('"title":{"contains":"кіото"}'), 'умова містить пошук за назвою й описом');
    console.assert(buildWhere(DEFAULT_QUERY) === null, 'без умов _where не створюється');
}
 
function checkPaging(): void {
    const items = Array.from({ length: 14 }, (_, index) => index);
    console.assert(paginate(items, 3, 6).data.length === 2, 'остання сторінка неповна');
    console.assert(paginate(items, 99, 6).page === 3, 'сторінка поза межами стає останньою');
    console.assert(paginate(items, 0, 6).page === 1, 'сторінка нижче одиниці стає першою');
    const empty = paginate([], 1, 6);
    console.assert(empty.pages === 1 && empty.total === 0, 'порожній масив дає одну порожню сторінку');
 
    const envelope = JSON.stringify(toPageEnvelope(paginate(destinations, 2, 6)));
    const page = parsePageResponse(envelope, isDestination);
    console.assert(page?.page === 2 && page.pages === 3 && page.total === destinations.length, 'номер сторінки обчислюється з prev');
    const first = parsePageResponse(JSON.stringify(toPageEnvelope(paginate(destinations, 1, 6))), isDestination);
    console.assert(first?.page === 1, 'без prev сторінка перша');
    const withBad = parsePageResponse(
        JSON.stringify({ first: 1, prev: null, next: null, last: 1, pages: 1, items: 2, data: [destinations[0], { id: 1 }] }),
        isDestination,
    );
    console.assert(withBad?.data.length === 1, 'некоректні елементи відкидаються');
    console.assert(parsePageResponse('[]', isDestination) === null, 'масив замість об’єкта дає null');
    console.assert(parsePageResponse('{"data":1}', isDestination) === null, 'відсутні поля дають null');
}
 
function checkDiff(): void {
    const original = firstDestination();
    console.assert(isEmptyPatch(diffItem(original, toNew(original))), 'без змін патч порожній');
    const changed = diffItem(original, { ...toNew(original), price: original.price + 1 });
    console.assert(JSON.stringify(changed) === JSON.stringify({ price: original.price + 1 }), 'змінене одне поле');
    const months = diffItem(original, { ...toNew(original), bestMonths: [1] });
    console.assert('bestMonths' in months && !('title' in months), 'масив порівнюється за значенням');
    const keys = Object.keys(toNew(original)).filter((key) => key !== 'climate');
    console.assert(
        keys.length === EDITABLE_FIELDS.length && keys.every((key) => EDITABLE_FIELDS.some((field) => field === key)),
        'EDITABLE_FIELDS охоплює всі поля, крім клімату',
    );
}
 
async function checkMock(): Promise<void> {
    const service = createMockService(FAST, { destinations, reviews });
    const created = await service.createDestination(toNew(firstDestination()));
    console.assert(created.id === 'new-id', 'імітація видає ідентифікатор');
    const afterCreate = await service.getPage({ ...DEFAULT_QUERY, page: 3 });
    console.assert(afterCreate.total === destinations.length + 1, 'створений запис потрапив до списку');
    const updated = await service.updateDestination('new-id', { price: 7 });
    console.assert(updated.price === 7 && updated.title === firstDestination().title, 'імітація змінює лише передані поля');
    await service.deleteDestination('new-id');
    console.assert((await service.getDestinations()).length === destinations.length, 'видалений запис зник');
    const error = await captureError(service.deleteDestination('new-id'));
    console.assert(error instanceof NotFoundError, 'повторне видалення дає NotFoundError');
    const withReviews = destinations.find((item) => reviews.some((review) => review.destinationId === item.id));
    if (withReviews !== undefined) {
        await service.deleteDestination(withReviews.id);
        console.assert((await service.getReviews(withReviews.id)).length === 0, 'відгуки видаленого напрямку зникли');
    }
    const broken = createMockService({ ...FAST, failureRate: 1 }, { destinations, reviews });
    const failure = await captureError(broken.createDestination(toNew(firstDestination())));
    console.assert(failure instanceof HttpError, 'збій імітації дає HttpError');
    console.assert(!(failure instanceof ParseError), 'збій не є помилкою розбору');
}
 
function checkNotice(): void {
    console.assert(readNotice(new URLSearchParams('notice=deleted')) === 'deleted', 'відоме повідомлення читається');
    console.assert(readNotice(new URLSearchParams('notice=<b>hack</b>')) === null, 'чуже значення відхиляється');
    console.assert(readNotice(new URLSearchParams('')) === null, 'без параметра повідомлення немає');
}
 
checkQuery();
checkPaging();
checkDiff();
checkNotice();
await checkClientMutations();
await checkMock();
console.log('Перевірки ЛР15 завершено');
 