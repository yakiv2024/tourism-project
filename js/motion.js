export function shouldAnimate(supported, reducedMotion) {
    return supported && !reducedMotion;
}
export function buildTransitionName(id, escape) {
    return `item-${escape(id)}`;
}
export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function canUseViewTransitions() {
    return shouldAnimate(typeof document.startViewTransition === 'function', prefersReducedMotion());
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    await transition.finished;
}
export function setTransitionName(image, id) {
    image.style.viewTransitionName = buildTransitionName(id, CSS.escape);
}
//# sourceMappingURL=motion.js.map