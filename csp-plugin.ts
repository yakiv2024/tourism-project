import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const INLINE_SCRIPT = /<script>([\s\S]*?)<\/script>/g;

function normalizeNewlines(text: string): string {
    return text.replace(/\r\n?/g, '\n');
}

export function hashInlineScripts(html: string): string[] {
    return [...html.matchAll(INLINE_SCRIPT)].map(([, code]) => {
        const digest = createHash('sha256')
            .update(normalizeNewlines(code ?? ''))
            .digest('base64');
        return `'sha256-${digest}'`;
    });
}

export function buildPolicy(scriptHashes: readonly string[], apiOrigin: string): string {
    const directives: readonly (readonly string[])[] = [
        ['default-src', "'self'"],
        ['script-src', "'self'", ...scriptHashes],
        ['style-src', "'self'"],
        ['img-src', "'self'", 'data:'],
        ['font-src', "'self'"],
        ['connect-src', "'self'", apiOrigin],
        ['object-src', "'none'"],
        ['base-uri', "'self'"],
        ['form-action', "'self'"],
    ];
    return directives.map((directive) => directive.join(' ')).join('; ');
}

export function contentSecurityPolicy(apiOrigin: string): Plugin {
    return {
        name: 'content-security-policy',
        apply: 'build',
        transformIndexHtml: {
            order: 'post',
            handler(html) {
                const policy = buildPolicy(hashInlineScripts(html), apiOrigin);
                return [
                    {
                        tag: 'meta',
                        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
                        injectTo: 'head-prepend',
                    },
                ];
            },
        },
    };
}
