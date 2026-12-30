import { isPlanChange } from './plan.js';
import { getLocalStorage, loadPlan } from './storage.js';
export function watchPlan(onChange) {
    window.addEventListener('storage', (event) => {
        if (isPlanChange(event.key)) {
            onChange(loadPlan(getLocalStorage()));
        }
    });
}
//# sourceMappingURL=plan-sync.js.map