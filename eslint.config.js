import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
    globalIgnores(['dist', 'coverage']),
    js.configs.recommended,
    tseslint.configs.strictTypeChecked,
    {
        languageOptions: {
            globals: globals.browser,
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            '@typescript-eslint/consistent-type-imports': 'error',
            eqeqeq: ['error', 'always'],
            'no-console': ['error', { allow: ['error', 'warn'] }],
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
        },
    },
    {
        files: ['eslint.config.js', 'scripts/**/*.mjs'],
        extends: [tseslint.configs.disableTypeChecked],
        languageOptions: {
            globals: globals.node,
        },
    },
    {
        files: ['vite.config.ts', 'html-partials.ts', 'tests/node/**/*.ts'],
        languageOptions: {
            globals: globals.node,
            parserOptions: {
                projectService: false,
                project: ['./tsconfig.node.json'],
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    prettier,
]);
