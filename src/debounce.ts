// Відкладає виклик, доки між викликами не мине delayMs.
// timerId живе в замиканні й спільний для всіх викликів повернутої функції.
// Args – кортеж типів параметрів переданої функції, тому типи не губляться.
export function debounce<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delayMs: number,
): (...args: Args) => void {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    return (...args: Args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            callback(...args);
        }, delayMs);
    };
}
