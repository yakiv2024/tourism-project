export const PLACEHOLDER_IMAGE = 'images/placeholder.svg';
export function toNewDestination(item) {
    return {
        title: item.title,
        category: item.category,
        price: item.price,
        addedAt: item.addedAt,
        bestMonth: item.bestMonth,
        bestMonths: item.bestMonths,
        inStock: item.inStock,
        itemCode: item.itemCode,
        image: item.image ?? PLACEHOLDER_IMAGE,
        imageSmall: item.imageSmall ?? PLACEHOLDER_IMAGE,
        imageAlt: item.imageAlt,
        description: item.description,
        climate: [],
    };
}
export function toEditedDestination(item, original, baseHref) {
    const created = toNewDestination(item);
    const originalImageUrl = original.image === '' ? '' : new URL(original.image, baseHref).href;
    const imageUnchanged = item.image === originalImageUrl || (item.image === null && original.image === '');
    return {
        ...created,
        bestMonth: created.bestMonths.includes(original.bestMonth)
            ? original.bestMonth
            : created.bestMonth,
        image: imageUnchanged ? original.image : created.image,
        imageSmall: imageUnchanged ? original.imageSmall : created.imageSmall,
        climate: original.climate,
    };
}
//# sourceMappingURL=destination-input.js.map