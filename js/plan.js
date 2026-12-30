import { PLAN_KEY } from './storage.js';
export const PLAN_STORAGE_FAILED_MESSAGE = 'Не вдалося зберегти план поїздок у браузері: після перезавантаження сторінки він зникне.';
export const PLAN_MOVES = ['up', 'down'];
export function isPlanMove(value) {
    return PLAN_MOVES.some((move) => move === value);
}
export function addToPlan(plan, id) {
    return plan.includes(id) ? [...plan] : [...plan, id];
}
export function removeFromPlan(plan, id) {
    return plan.filter((item) => item !== id);
}
export function togglePlan(plan, id) {
    return plan.includes(id) ? removeFromPlan(plan, id) : addToPlan(plan, id);
}
export function movePlanItem(plan, id, move) {
    const index = plan.indexOf(id);
    const target = move === 'up' ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= plan.length) {
        return [...plan];
    }
    const next = [...plan];
    const current = next[index];
    const neighbour = next[target];
    if (current === undefined || neighbour === undefined) {
        return next;
    }
    next[index] = neighbour;
    next[target] = current;
    return next;
}
export function isPlanChange(key) {
    return key === null || key === PLAN_KEY;
}
export function describePlanMove(title, position, total) {
    return `«${title}»: позиція ${position} з ${total}`;
}
export function describePlanRemoval(title) {
    return `«${title}» прибрано з плану поїздок`;
}
//# sourceMappingURL=plan.js.map