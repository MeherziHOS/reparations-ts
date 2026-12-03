// Page de la file d'attente (version JavaScript de départ).
import './style.css';
import { chargerFile } from './api.js';
import { afficherFile } from './affichage.js';
import { formaterPoids, totalKilos } from './reparations.js';

const LIBELLES = {
    electromenager: 'Petit électroménager',
    textiles: 'Vêtements et textiles',
    velos: 'Vélos',
};

const choixAtelier = document.querySelector('#atelier');
const liste = document.querySelector('#file');
const zoneEtat = document.querySelector('#etat');
const zoneBilan = document.querySelector('#bilan');

async function actualiser() {
    const atelier = choixAtelier.value;
    zoneEtat.textContent = 'Chargement de la file…';
    const file = await chargerFile(atelier);
    afficherFile(liste, file);
    const attendent = file.filter((o) => o.statut.type === 'en-attente').length;
    zoneEtat.textContent =
        "File d'attente – " + LIBELLES[atelier] + ' : ' + attendent + ' personne(s) attendent.';
    zoneBilan.textContent = 'Kilos évités : ' + formaterPoids(totalKilos(file));
}

choixAtelier.addEventListener('change', actualiser);

actualiser();
