export const NOTICES = {
    created: 'Напрямок додано',
    updated: 'Зміни збережено',
    deleted: 'Напрямок видалено',
} as const;
 
export type Notice = keyof typeof NOTICES;
 
export const NOTICE_PARAM = 'notice';
 
function isNotice(value: string): value is Notice {
    return Object.keys(NOTICES).includes(value);
}
 
export function readNotice(params: URLSearchParams): Notice | null {
    const value = params.get(NOTICE_PARAM);
    return value !== null && isNotice(value) ? value : null;
}
 
export function showNotice(element: HTMLElement, notice: Notice): void {
    element.textContent = NOTICES[notice];
    element.hidden = false;
}
 
export function showNoticeText(element: HTMLElement, text: string): void {
    element.textContent = text;
    element.hidden = false;
}
 
export function hideNotice(element: HTMLElement): void {
    element.textContent = '';
    element.hidden = true;
}
 
export function clearNoticeParam(): void {
    const url = new URL(window.location.href);
    url.searchParams.delete(NOTICE_PARAM);
    window.history.replaceState(null, '', url);
}
 
export function showNoticeFromUrl(element: HTMLElement): void {
    const notice = readNotice(new URLSearchParams(window.location.search));
    if (notice !== null) {
        showNotice(element, notice);
        clearNoticeParam();
    }
}
 