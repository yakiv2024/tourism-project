function abortReason(signal: AbortSignal): Error {
    return signal.reason instanceof Error
        ? signal.reason
        : new DOMException('Операцію скасовано', 'AbortError');
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(abortReason(signal));
            return;
        }
        const timerId = setTimeout(() => {
            signal?.removeEventListener('abort', handleAbort);
            resolve();
        }, ms);
        function handleAbort(): void {
            clearTimeout(timerId);
            if (signal !== undefined) {
                reject(abortReason(signal));
            }
        }
        signal?.addEventListener('abort', handleAbort, { once: true });
    });
}
