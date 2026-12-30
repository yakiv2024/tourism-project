import { PLAN_KEY } from './storage.js';

export const PLAN_STORAGE_FAILED_MESSAGE =
    'Не вдалося зберегти план поїздок у браузері: після перезавантаження сторінки він зникне.';

export const PLAN_MOVES = ['up', 'down'] as const;

export type PlanMove = (typeof PLAN_MOVES)[number];

export function isPlanMove(value: string | undefined): value is PlanMove {
    return PLAN_MOVES.some((move) => move === value);
}

export function addToPlan(plan: readonly string[], id: string): readonly string[] {
    return plan.includes(id) ? [...plan] : [...plan, id];
}

export function removeFromPlan(plan: readonly string[], id: string): readonly string[] {
    return plan.filter((item) => item !== id);
}

export function togglePlan(plan: readonly string[], id: string): readonly string[] {
    return plan.includes(id) ? removeFromPlan(plan, id) : addToPlan(plan, id);
}

export function movePlanItem(
    plan: readonly string[],
    id: string,
    move: PlanMove,
): readonly string[] {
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

export function isPlanChange(key: string | null): boolean {
    return key === null || key === PLAN_KEY;
}

export function describePlanMove(title: string, position: number, total: number): string {
    return `«${title}»: позиція ${position} з ${total}`;
}

export function describePlanRemoval(title: string): string {
    return `«${title}» прибрано з плану поїздок`;
}
