// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
    htmlPartials,
    includePartials,
    markCurrentPage,
    readPartial,
} from '../../html-partials.js';

const PARTIALS: Readonly<Record<string, string>> = {
    'site-header.html':
        '<header><a href="index.html">Каталог</a><a href="about.html">Про проєкт</a></header>',
    'site-footer.html': '<footer><a href="index.html">Каталог</a></footer>',
};

function load(name: string): string {
    const content = PARTIALS[name];
    if (content === undefined) {
        throw new Error(`Не знайдено partial ${name}`);
    }
    return content;
}

describe('markCurrentPage', () => {
    it('додає aria-current лише до посилання на поточну сторінку', () => {
        const html = markCurrentPage(PARTIALS['site-header.html'] ?? '', 'index.html');
        expect(html).toContain('<a href="index.html" aria-current="page">Каталог</a>');
        expect(html).toContain('<a href="about.html">Про проєкт</a>');
    });

    it('позначає всі посилання на поточну сторінку', () => {
        const html = '<a href="a.html">1</a><a href="a.html">2</a>';
        expect(markCurrentPage(html, 'a.html').match(/aria-current="page"/g)).toHaveLength(2);
    });

    it('не дублює вже наявний aria-current', () => {
        const html = '<a href="a.html" aria-current="page">1</a>';
        expect(markCurrentPage(html, 'a.html')).toBe(html);
    });

    it('зберігає інші атрибути посилання', () => {
        const html = '<a href="a.html" class="nav__link">1</a>';
        expect(markCurrentPage(html, 'a.html')).toBe(
            '<a href="a.html" class="nav__link" aria-current="page">1</a>',
        );
    });

    it('не плутає схожі назви сторінок', () => {
        const html = '<a href="admin.html">1</a><a href="admin-edit.html">2</a>';
        expect(markCurrentPage(html, 'admin.html')).toBe(
            '<a href="admin.html" aria-current="page">1</a><a href="admin-edit.html">2</a>',
        );
    });

    it('сторінка зі спеціальними символами в назві не ламає регулярний вираз', () => {
        expect(() => markCurrentPage('<a href="a.html">1</a>', 'a(b.html')).not.toThrow();
    });
});

describe('includePartials', () => {
    it('підставляє вміст partial замість директиви', () => {
        const page = '<body><!-- include: site-footer.html --></body>';
        expect(includePartials(page, 'about.html', load)).toBe(
            '<body><footer><a href="index.html">Каталог</a></footer></body>',
        );
    });

    it('підставляє кілька директив і позначає поточну сторінку в кожній', () => {
        const page = '<!-- include: site-header.html -->\n<!-- include: site-footer.html -->';
        const result = includePartials(page, 'index.html', load);
        expect(result.match(/aria-current="page"/g)).toHaveLength(2);
        expect(result).not.toContain('include:');
    });

    it('сторінка без директив лишається без змін', () => {
        const page = '<a href="index.html">Каталог</a>';
        expect(includePartials(page, 'index.html', load)).toBe(page);
    });

    it('посилання поза partial не отримують aria-current', () => {
        const page = '<a href="index.html">Поза шапкою</a><!-- include: site-footer.html -->';
        expect(includePartials(page, 'index.html', load)).toContain(
            '<a href="index.html">Поза шапкою</a>',
        );
    });

    it('відсутній partial зупиняє обробку помилкою', () => {
        expect(() => includePartials('<!-- include: missing.html -->', 'index.html', load)).toThrow(
            'missing.html',
        );
    });

    it.each([
        { directive: '<!-- include: ../secret.html -->' },
        { directive: '<!-- include: dir/file.html -->' },
        { directive: '<!-- include: file.txt -->' },
        { directive: '<!-- include: -->' },
    ])('директива «$directive» не обробляється', ({ directive }) => {
        expect(includePartials(directive, 'index.html', load)).toBe(directive);
    });

    it('допускає пробіли навколо директиви', () => {
        expect(includePartials('<!--include:site-footer.html-->', 'x.html', load)).toContain(
            '<footer>',
        );
    });
});

describe('readPartial і плагін', () => {
    let directory = '';

    beforeAll(() => {
        directory = mkdtempSync(join(tmpdir(), 'partials-'));
        writeFileSync(join(directory, 'one.html'), '\n<p>Один</p>\n\n');
    });

    afterAll(() => {
        rmSync(directory, { recursive: true, force: true });
    });

    it('readPartial читає файл і прибирає зайві порожні рядки', () => {
        expect(readPartial(directory, 'one.html')).toBe('<p>Один</p>');
    });

    it('readPartial кидає помилку для відсутнього файлу', () => {
        expect(() => readPartial(directory, 'none.html')).toThrow('none.html');
    });

    it('htmlPartials повертає плагін із назвою й хуками Vite', () => {
        const plugin = htmlPartials(directory);
        expect(plugin.name).toBe('html-partials');
        expect(plugin.transformIndexHtml).toBeDefined();
        expect(plugin.configureServer).toBeDefined();
    });
});
