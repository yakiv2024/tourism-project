export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function readAllText(data, name) {
    return data.getAll(name).filter((value) => typeof value === 'string');
}
export function normalizeSpaces(value) {
    return value.trim().replace(/\s+/g, ' ');
}
export function parseOptionalNumber(text) {
    const trimmed = text.trim();
    if (trimmed === '') {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}
export function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
//# sourceMappingURL=form-values.js.map