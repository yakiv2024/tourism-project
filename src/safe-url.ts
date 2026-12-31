export const ALLOWED_PROTOCOLS: readonly string[] = ['https:', 'http:'];

export function toSafeUrl(value: string, base: string): string | null {
    if (value.trim() === '') {
        return null;
    }
    try {
        const url = new URL(value, base);
        return ALLOWED_PROTOCOLS.includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}
