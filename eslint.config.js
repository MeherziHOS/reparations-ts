import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

// Le code de l'application (src/) est vérifié avec les règles qui s'appuient sur les types.
// Les tests fournis, l'API locale et les fichiers de configuration ne sont pas à modifier.
export default defineConfig([
    globalIgnores(['dist', 'tests', 'serveur', '*.config.js']),
    {
        files: ['src/**/*.js'],
        extends: [js.configs.recommended],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ['src/**/*.{ts,tsx}'],
        extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
        },
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-non-null-assertion': 'error',
        },
    },
]);
