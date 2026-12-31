import { describe, expect, it } from 'vitest';
import { buildPolicy, contentSecurityPolicy, hashInlineScripts } from '../../csp-plugin.js';

const API_ORIGIN = 'http://localhost:3000';
const CONSOLE_LOG_ONE_HASH = "'sha256-CihokcEcBW4atb/CW/XWsvWwbTjqwQlE9nj9ii5ww5M='";

describe('hashInlineScripts', () => {
    it('повертає хеш sha256 у base64 для відомого рядка', () => {
        expect(hashInlineScripts('<script>console.log(1)</script>')).toEqual([
            CONSOLE_LOG_ONE_HASH,
        ]);
    });

    it('хешує кожен вбудований скрипт окремо', () => {
        const html = '<script>a()</script><p></p><script>\n  b()\n</script>';
        const hashes = hashInlineScripts(html);
        expect(hashes).toHaveLength(2);
        expect(hashes[0]).not.toBe(hashes[1]);
    });

    it('враховує пробіли й переноси рядків усередині скрипта', () => {
        const [compact] = hashInlineScripts('<script>a()</script>');
        const [spaced] = hashInlineScripts('<script> a() </script>');
        expect(compact).not.toBe(spaced);
    });

    it('дає однаковий хеш для переносів рядків CRLF і LF', () => {
        const unix = hashInlineScripts('<script>\n    a();\n    b();\n</script>');
        const windows = hashInlineScripts('<script>\r\n    a();\r\n    b();\r\n</script>');
        expect(windows).toEqual(unix);
    });

    it('повертає порожній масив для сторінки без вбудованих скриптів', () => {
        const html =
            '<html><head><script type="module" src="/src/main.ts"></script></head><body></body></html>';
        expect(hashInlineScripts(html)).toEqual([]);
    });

    it('не хешує блоки даних із атрибутом type', () => {
        const html = '<script type="application/ld+json">{"a":1}</script>';
        expect(hashInlineScripts(html)).toEqual([]);
    });
});

describe('buildPolicy', () => {
    const policy = buildPolicy([CONSOLE_LOG_ONE_HASH], API_ORIGIN);
    const directives = policy.split('; ');

    it.each([
        "default-src 'self'",
        `script-src 'self' ${CONSOLE_LOG_ONE_HASH}`,
        "style-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src 'self' ${API_ORIGIN}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ])('містить директиву %s', (directive) => {
        expect(directives).toContain(directive);
    });

    it('не дозволяє unsafe-inline та unsafe-eval', () => {
        expect(policy).not.toContain('unsafe-inline');
        expect(policy).not.toContain('unsafe-eval');
    });

    it('без вбудованих скриптів лишає в script-src лише self', () => {
        expect(buildPolicy([], API_ORIGIN).split('; ')).toContain("script-src 'self'");
    });
});

describe('contentSecurityPolicy', () => {
    const plugin = contentSecurityPolicy(API_ORIGIN);

    it('діє лише під час збірки', () => {
        expect(plugin.apply).toBe('build');
    });

    it('виконується після інших перетворень HTML', () => {
        expect(plugin.transformIndexHtml).toMatchObject({ order: 'post' });
    });
});
