export function shouldAnimate(supported: boolean, reducedMotion: boolean): boolean {
    return supported && !reducedMotion;
}

export function buildTransitionName(id: string, escape: (value: string) => string): string {
    return `item-${escape(id)}`;
}

export function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseViewTransitions(): boolean {
    return shouldAnimate(
        typeof document.startViewTransition === 'function',
        prefersReducedMotion(),
    );
}

export async function updateWithTransition(update: () => void): Promise<void> {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    await transition.finished;
}

export function setTransitionName(image: HTMLImageElement, id: string): void {
    image.style.viewTransitionName = buildTransitionName(id, CSS.escape);
}
