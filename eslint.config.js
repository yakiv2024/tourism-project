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
            'no-eval': 'error',
            'no-new-func': 'error',
            '@typescript-eslint/no-implied-eval': 'error',
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'AssignmentExpression > MemberExpression.left[property.name=/^(innerHTML|outerHTML)$/]',
                    message:
                        'Запис у innerHTML та outerHTML заборонений: використовуйте textContent або createElement.',
                },
                {
                    selector:
                        'CallExpression[callee.property.name=/^(insertAdjacentHTML|write|writeln)$/]',
                    message:
                        'insertAdjacentHTML, document.write і document.writeln заборонені: створюйте вузли через DOM API.',
                },
            ],
        },
    },
    {
        name: 'tests і scripts: фікстури з літералів та Node-скрипти без DOM, process.stdout.write дозволений',
        files: ['tests/**/*.ts', 'scripts/**/*.mjs'],
        rules: {
            'no-restricted-syntax': 'off',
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
        files: ['vite.config.ts', 'html-partials.ts', 'csp-plugin.ts', 'tests/node/**/*.ts'],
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
