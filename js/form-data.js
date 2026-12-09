// перетворення даних форми на об'єкт моделі й заповнення форми з об'єкта
export function normalizeText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
function textOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : text;
}
function numberOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : Number(text);
}
// FormData → об'єкт за словником моделі docs/model.md
export function formDataToItem(formData, { id }) {
    const bestMonths = formData.getAll('bestMonths').map(Number);
    return {
        id,
        title: normalizeText(formData.get('title')),
        category: normalizeText(formData.get('category')),
        price: numberOrNull(formData.get('price')),
        addedAt: normalizeText(formData.get('addedAt')),
        bestMonths,
        bestMonth: bestMonths[0] ?? null,
        inStock: formData.has('inStock'),
        itemCode: textOrNull(formData.get('itemCode')),
        image: textOrNull(formData.get('image')),
        imageSmall: textOrNull(formData.get('image')),
        imageAlt: normalizeText(formData.get('imageAlt')),
        description: normalizeText(formData.get('description')),
        climate: [],
    };
}
export function formDataToReview(formData) {
    return {
        authorName: textOrNull(formData.get('authorName')),
        email: normalizeText(formData.get('email')),
        phone: textOrNull(formData.get('phone')),
        tripStart: normalizeText(formData.get('tripStart')),
        tripEnd: normalizeText(formData.get('tripEnd')),
        persons: numberOrNull(formData.get('persons')),
        rating: numberOrNull(formData.get('rating')),
        tripType: textOrNull(formData.get('tripType')),
        comment: normalizeText(formData.get('comment')),
        consent: formData.has('consent'),
    };
}
// встановлює властивості полів, а не атрибути
// відносний шлях до фото перетворюється на повну адресу, бо поле має type="url"
export function fillForm(form, item, baseHref) {
    const months = item.bestMonths ?? [item.bestMonth];
    form.elements.namedItem('id').value = item.id;
    form.elements.title.value = item.title;
    form.elements.category.value = item.category;
    form.elements.price.value = String(item.price);
    form.elements.addedAt.value = item.addedAt;
    form.elements.image.value = item.image ? new URL(item.image, baseHref).href : '';
    form.elements.imageAlt.value = item.imageAlt ?? '';
    form.elements.description.value = item.description;
    form.elements.inStock.checked = item.inStock;
    form.elements.itemCode.value = item.itemCode ?? '';
    for (const box of form.querySelectorAll('input[name="bestMonths"]')) {
        box.checked = months.includes(Number(box.value));
    }
}
//# sourceMappingURL=form-data.js.map