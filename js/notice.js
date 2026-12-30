export const NOTICES = {
    created: 'Напрямок додано',
    updated: 'Зміни збережено',
    deleted: 'Напрямок видалено',
};
export const NOTICE_PARAM = 'notice';
function isNotice(value) {
    return Object.keys(NOTICES).includes(value);
}
export function readNotice(params) {
    const value = params.get(NOTICE_PARAM);
    return value !== null && isNotice(value) ? value : null;
}
export function showNotice(element, notice) {
    element.textContent = NOTICES[notice];
    element.hidden = false;
}
export function showNoticeText(element, text) {
    element.textContent = text;
    element.hidden = false;
}
export function hideNotice(element) {
    element.textContent = '';
    element.hidden = true;
}
export function clearNoticeParam() {
    const url = new URL(window.location.href);
    url.searchParams.delete(NOTICE_PARAM);
    window.history.replaceState(null, '', url);
}
export function showNoticeFromUrl(element) {
    const notice = readNotice(new URLSearchParams(window.location.search));
    if (notice !== null) {
        showNotice(element, notice);
        clearNoticeParam();
    }
}
//# sourceMappingURL=notice.js.map