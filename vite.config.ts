import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { contentSecurityPolicy } from './csp-plugin.js';
import { htmlPartials } from './html-partials.js';
import { API_BASE_URL } from './src/config.js';

export default defineConfig({
    base: '/tourism-project/',
    plugins: [
        htmlPartials(resolve(import.meta.dirname, 'partials')),
        contentSecurityPolicy(new URL(API_BASE_URL).origin),
    ],
    build: {
        cssTarget: 'esnext',
        rolldownOptions: {
            input: {
                main: 'index.html',
                about: 'about.html',
                details: 'details.html',
                admin: 'admin.html',
                adminEdit: 'admin-edit.html',
                notFound: '404.html',
            },
        },
    },
    test: {
        environment: 'jsdom',
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html'],
            reportsDirectory: 'coverage',
            include: [
                'src/collection.ts',
                'src/paginate.ts',
                'src/validators.ts',
                'src/format.ts',
                'src/parse.ts',
                'src/guards.ts',
                'src/plan.ts',
                'src/favorites.ts',
                'src/catalog-query.ts',
                'src/catalog-params.ts',
                'src/storage.ts',
                'src/http-service.ts',
                'src/retry.ts',
                'src/delay.ts',
                'src/errors.ts',
                'src/safe-url.ts',
                'src/coordinates.ts',
            ],
            thresholds: {
                lines: 80,
                perFile: true,
            },
        },
    },
});
