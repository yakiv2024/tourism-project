export const RELATED_LIMIT = 3;
export function isSimilarBudget(base, other) {
    return Math.abs(other - base) * 10 <= base * 3;
}
export function selectRelated(item, candidates) {
    return candidates
        .filter((other) => other.id !== item.id
        && other.category === item.category
        && isSimilarBudget(item.price, other.price))
        .slice(0, RELATED_LIMIT);
}
export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getDestination(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameCategory = await service.getDestinationsByCategory(item.category, signal);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: selectRelated(item, sameCategory),
    };
}
//# sourceMappingURL=details-loader.js.map