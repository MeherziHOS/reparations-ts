import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiReparations } from './serveur/api-locale.js';

// Deux pages : la file d'attente en TypeScript (index.html) et sa version React (react.html).
// L'API locale (serveur/api-locale.js) répond sur /api, à la même adresse que les pages
// (pas pendant les tests : ils remplacent fetch par une fausse fonction).
export default defineConfig(({ mode }) => ({
    plugins: [react(), ...(mode === 'test' ? [] : [apiReparations()])],
    build: {
        rollupOptions: {
            input: { index: 'index.html', react: 'react.html' },
        },
    },
    test: {
        environment: 'node',
    },
}));
