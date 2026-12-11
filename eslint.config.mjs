import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

export default defineConfig([
    globalIgnores(['**/node_modules/**', '.yarn/**', '**/dist/**', '**/coverage/**']),
    {
        files: ['**/*.{js,mjs,cjs}'],
        extends: [js.configs.recommended],
        languageOptions: { globals: globals.node }
    }
]);
