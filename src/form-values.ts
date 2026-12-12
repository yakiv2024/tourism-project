// Читання значень форм і адресного рядка: те, що приходить на межі програми, ще не є моделлю.
 
// FormData.get() повертає string | File | null, тому значення перевіряється явно
export function readText(data: FormData, name: string): string {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
 
// усі значення групи прапорців; файли й інші види значень відкидаються
export function readAllText(data: FormData, name: string): string[] {
    return data.getAll(name).filter((value) => typeof value === 'string');
}
 
// пробіли на краях прибираються, внутрішні повтори стискаються до одного
export function normalizeSpaces(value: string): string {
    return value.trim().replace(/\s+/g, ' ');
}
 
// порожній рядок, самі пробіли й нечислове значення дають null, а не 0 чи NaN
export function parseOptionalNumber(text: string): number | null {
    const trimmed = text.trim();
    if (trimmed === '') {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}
 
// параметр id сторінок деталей і редагування; відсутній параметр дає null
export function readItemId(search: string): string | null {
    return new URLSearchParams(search).get('id');
}
 