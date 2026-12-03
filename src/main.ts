// Page de la file d'attente (version JavaScript de départ).
import './style.css';
import { chargerFile } from './api.js';
import { afficherFile } from './affichage.js';
import { formaterPoids, totalKilos } from './reparations';

const LIBELLES: Record<string, string> = {
    electromenager: 'Petit électroménager',
    textiles: 'Vêtements et textiles',
    velos: 'Vélos',
};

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
const actualiser = async () => {
    const atelier = choixAtelier.value;

    zoneEtat.textContent = 'Chargement de la file…';

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- api.js n'est pas encore migré (fiche 6)
   const file: { statut: { type: string; poidsKg?: number } }[] =
    await chargerFile(atelier);

    afficherFile(liste, file);

    const attendent = file.filter(
        (o) => o.statut.type === 'en-attente'
    ).length;

    zoneEtat.textContent =
        "File d'attente – " +
        (LIBELLES[atelier] ?? atelier) +
        ' : ' +
        attendent +
        ' personne(s) attendent.';

    zoneBilan.textContent =
        'Kilos évités : ' + formaterPoids(totalKilos(file.map((o) => o.statut.poidsKg)));
};

choixAtelier.addEventListener('change', () => {
    void actualiser();
});

void actualiser();
