import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';
 
const INCLUDE = /<!--\s*include:\s*([\w-]+\.html)\s*-->/g;
 
function escapePattern(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
 
export function readPartial(directory: string, name: string): string {
    return readFileSync(resolve(directory, name), 'utf-8').trim();
}
 
export function markCurrentPage(html: string, page: string): string {
    const link = new RegExp(`<a href="${escapePattern(page)}"([^>]*)>`, 'g');
    return html.replace(link, (match: string, rest: string) =>
        rest.includes('aria-current') ? match : `<a href="${page}"${rest} aria-current="page">`,
    );
}
 
export function includePartials(
    html: string,
    page: string,
    load: (name: string) => string,
): string {
    return html.replace(INCLUDE, (_directive, name: string) => markCurrentPage(load(name), page));
}
 
export function htmlPartials(directory: string): Plugin {
    const root = resolve(directory);
    return {
        name: 'html-partials',
        transformIndexHtml: {
            order: 'pre',
            handler(html, context) {
                const page = basename(context.filename);
                return includePartials(html, page, (name) => readPartial(root, name));
            },
        },
        configureServer(server) {
            server.watcher.add(root);
            server.watcher.on('change', (file) => {
                if (resolve(file).startsWith(root)) {
                    server.hot.send({ type: 'full-reload' });
                }
            });
        },
    };
}
 