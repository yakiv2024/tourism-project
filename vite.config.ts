import { defineConfig } from 'vitest/config';
 
export default defineConfig({
    base: './',
    build: {
        cssTarget: 'esnext',
        rolldownOptions: {
            input: {
                main: 'index.html',
                about: 'about.html',
                details: 'details.html',
                admin: 'admin.html',
                adminEdit: 'admin-edit.html',
            },
        },
    },
    test: {
        environment: 'jsdom',
    },
});
 