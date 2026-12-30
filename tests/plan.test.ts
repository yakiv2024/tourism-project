import { describe, expect, it } from 'vitest';
import {
    addToPlan,
    describePlanMove,
    describePlanRemoval,
    isPlanChange,
    isPlanMove,
    movePlanItem,
    removeFromPlan,
    togglePlan,
} from '../src/plan.js';
import { PLAN_KEY } from '../src/storage.js';
 
describe('зміни плану', () => {
    it('addToPlan додає в кінець і не дублює', () => {
        expect(addToPlan(['a'], 'b')).toEqual(['a', 'b']);
        expect(addToPlan(['a', 'b'], 'a')).toEqual(['a', 'b']);
    });
 
    it('removeFromPlan прибирає елемент і зберігає порядок решти', () => {
        expect(removeFromPlan(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
        expect(removeFromPlan(['a'], 'x')).toEqual(['a']);
    });
 
    it('togglePlan додає й прибирає по черзі', () => {
        const added = togglePlan([], 'a');
        expect(added).toEqual(['a']);
        expect(togglePlan(added, 'a')).toEqual([]);
    });
 
    it('не змінює вхідний масив', () => {
        const plan = ['a', 'b'];
        addToPlan(plan, 'c');
        removeFromPlan(plan, 'a');
        movePlanItem(plan, 'a', 'down');
        expect(plan).toEqual(['a', 'b']);
    });
});
 
describe('movePlanItem', () => {
    it.each([
        { id: 'b', move: 'up' as const, expected: ['b', 'a', 'c'] },
        { id: 'b', move: 'down' as const, expected: ['a', 'c', 'b'] },
        { id: 'a', move: 'up' as const, expected: ['a', 'b', 'c'] },
        { id: 'c', move: 'down' as const, expected: ['a', 'b', 'c'] },
        { id: 'x', move: 'up' as const, expected: ['a', 'b', 'c'] },
    ])('$id $move', ({ id, move, expected }) => {
        expect(movePlanItem(['a', 'b', 'c'], id, move)).toEqual(expected);
    });
});
 
describe('допоміжні функції плану', () => {
    it.each([
        { value: 'up', expected: true },
        { value: 'down', expected: true },
        { value: 'left', expected: false },
        { value: undefined, expected: false },
    ])('isPlanMove($value)', ({ value, expected }) => {
        expect(isPlanMove(value)).toBe(expected);
    });
 
    it.each([
        { key: null, expected: true },
        { key: PLAN_KEY, expected: true },
        { key: 'tourism-project:theme:v1', expected: false },
    ])('isPlanChange($key)', ({ key, expected }) => {
        expect(isPlanChange(key)).toBe(expected);
    });
 
    it('describePlanMove і describePlanRemoval складають оголошення', () => {
        expect(describePlanMove('Рим', 2, 5)).toBe('«Рим»: позиція 2 з 5');
        expect(describePlanRemoval('Рим')).toBe('«Рим» прибрано з плану поїздок');
    });
});
 