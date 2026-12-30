import { describe, expect, it } from 'vitest';
import { paginate, toPageEnvelope } from '../src/paginate.js';
 
const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
 
describe('paginate', () => {
    it.each([
        { page: 1, expectedData: [1, 2, 3, 4, 5, 6], expectedPage: 1 },
        { page: 3, expectedData: [13], expectedPage: 3 },
        { page: 0, expectedData: [1, 2, 3, 4, 5, 6], expectedPage: 1 },
        { page: 99, expectedData: [13], expectedPage: 3 },
    ])('сторінка $page → $expectedPage', ({ page, expectedData, expectedPage }) => {
        const result = paginate(items, page, 6);
        expect(result.data).toEqual(expectedData);
        expect(result.page).toBe(expectedPage);
        expect(result.pages).toBe(3);
        expect(result.total).toBe(13);
    });
 
    it('порожній список дає одну порожню сторінку', () => {
        expect(paginate([], 1, 6)).toEqual({ data: [], page: 1, pages: 1, total: 0 });
    });
});
 
describe('toPageEnvelope', () => {
    it('перша сторінка не має попередньої', () => {
        const envelope = toPageEnvelope(paginate(items, 1, 6));
        expect(envelope.prev).toBeNull();
        expect(envelope.next).toBe(2);
        expect(envelope.last).toBe(3);
        expect(envelope.items).toBe(13);
    });
 
    it('остання сторінка не має наступної', () => {
        const envelope = toPageEnvelope(paginate(items, 3, 6));
        expect(envelope.prev).toBe(2);
        expect(envelope.next).toBeNull();
    });
});
 