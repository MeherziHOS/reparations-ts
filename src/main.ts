// Page de la file d'attente (version JavaScript de départ).
import './style.css';
import { chargerFile } from './api.js';
import { afficherFile } from './affichage.js';
import type { ObjetDepose } from './types';
import { LIBELLES_ATELIERS } from './types';
import { bilan, formaterPoids, poidsDe, totalKilos } from './reparations';

const choixAtelier = document.querySelector('#atelier');
const liste = document.querySelector('#file');
const zoneEtat = document.querySelector('#etat');
const zoneBilan = document.querySelector('#bilan');

if (
    !(choixAtelier instanceof HTMLSelectElement) ||
    liste === null ||
    zoneEtat === null ||
    zoneBilan === null
) {
    throw new Error('Éléments HTML introuvables ou invalides.');
}

// Fonction fléchée déclarée après la vérification
const actualiser = async (): Promise<void> => {
    const atelier = choixAtelier.value;

    if (atelier !== 'electromenager' && atelier !== 'textiles' && atelier !== 'velos') {
        return;
    }

    zoneEtat.textContent = 'Chargement de la file…';

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- api.js pas encore migré
    const file: ObjetDepose[] = await chargerFile(atelier);

    afficherFile(liste, file);

    const attendent = file.filter((o) => o.statut.type === 'en-attente').length;

    zoneEtat.textContent = `File d'attente – ${LIBELLES_ATELIERS[atelier]} : ${attendent} personne(s) attendent.`;

    const comptes = bilan(file);

    zoneBilan.textContent = `Réparés : ${comptes.repare} · à revenir : ${comptes['a-revenir']} · kilos évités : ${formaterPoids(totalKilos(file.map(poidsDe)))}`;
};

choixAtelier.addEventListener('change', () => {
    void actualiser();
});

void actualiser();
