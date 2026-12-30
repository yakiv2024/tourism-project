import { isPlanChange } from './plan.js';
import { getLocalStorage, loadPlan } from './storage.js';
 
export function watchPlan(onChange: (plan: readonly string[]) => void): void {
    window.addEventListener('storage', (event) => {
        if (isPlanChange(event.key)) {
            onChange(loadPlan(getLocalStorage()));
        }
    });
}
 