import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/debounce.js';
 
describe('debounce', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
 
    afterEach(() => {
        vi.useRealTimers();
    });
 
    it('не викликає функцію до завершення затримки', () => {
        const callback = vi.fn<(value?: string) => void>();
        const debounced = debounce(callback, 300);
        debounced();
        vi.advanceTimersByTime(299);
        expect(callback).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(callback).toHaveBeenCalledTimes(1);
    });
 
    it('серія викликів дає один виклик з останніми аргументами', () => {
        const callback = vi.fn<(value?: string) => void>();
        const debounced = debounce(callback, 300);
        debounced('р');
        vi.advanceTimersByTime(200);
        debounced('ри');
        vi.advanceTimersByTime(200);
        debounced('рим');
        vi.advanceTimersByTime(300);
        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback).toHaveBeenCalledWith('рим');
    });
 
    it('після паузи спрацьовує знову', () => {
        const callback = vi.fn<(value?: string) => void>();
        const debounced = debounce(callback, 100);
        debounced();
        vi.advanceTimersByTime(100);
        debounced();
        vi.advanceTimersByTime(100);
        expect(callback).toHaveBeenCalledTimes(2);
    });
});
 