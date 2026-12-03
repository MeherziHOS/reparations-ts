import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../style.css';
import { App } from './App';

const racine = document.getElementById('racine');
if (racine === null) throw new Error('Élément #racine introuvable dans react.html');

createRoot(racine).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
