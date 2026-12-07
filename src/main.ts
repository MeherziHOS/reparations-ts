import './style.css';
import type { ObjetDepose } from './types';
import { LIBELLES_ATELIERS } from './types';
import { chargerFile, envoyerStatut, messageErreur } from './api';
import { afficherFile, annoncer, element, HEURE_ATELIER } from './affichage';
import { bilan, formaterPoids, poidsDe, totalKilos } from './reparations';
import { estAtelier } from './validation';

const choixAtelier = element('#atelier', HTMLSelectElement);
const champReparateur = element('#reparateur', HTMLInputElement);
const liste = element('#file', HTMLUListElement);
const zoneEtat = element('#etat', HTMLParagraphElement);
const zoneBilan = element('#bilan', HTMLParagraphElement);

let file: ObjetDepose[] = [];
async function actualiser(): Promise<void> {
    const atelier = choixAtelier.value;

    if (!estAtelier(atelier)) return;

    annoncer(zoneEtat, 'Chargement de la file…');

    const resultat = await chargerFile(atelier);

    if (!resultat.ok) {
        annoncer(zoneEtat, messageErreur(resultat.erreur), true);
        return;
    }

    file = resultat.valeur.objets;
    afficherFile(liste, file);

    const attendent = file.filter((o) => o.statut.type === 'en-attente').length;

    const ignores = resultat.valeur.ignores;

    annoncer(
        zoneEtat,
        `File d'attente – ${LIBELLES_ATELIERS[atelier]} : ${attendent} personne(s) attendent.` +
            (ignores.length > 0
                ? ` ${ignores.length} objet(s) ignoré(s) : données invalides (${ignores.join(', ')}).`
                : ''),
    );

    const comptes = bilan(file);

    zoneBilan.textContent = `Réparés : ${comptes.repare} · à revenir : ${comptes['a-revenir']} · kilos évités : ${formaterPoids(totalKilos(file.map(poidsDe)))}`;
}
async function prendreEnCharge(numero: string): Promise<void> {
    const reparateur = champReparateur.value.trim();

    if (reparateur === '') {
        annoncer(zoneEtat, 'Indiquez votre prénom et l’initiale de votre nom.', true);
        champReparateur.focus();
        return;
    }

    const resultat = await envoyerStatut(numero, {
        type: 'en-cours',
        reparateur,
        depuis: HEURE_ATELIER,
    });

    if (!resultat.ok) {
        annoncer(zoneEtat, messageErreur(resultat.erreur), true);
        return;
    }

    await actualiser();

    annoncer(zoneEtat, `${resultat.valeur.numero} pris en charge par ${reparateur}.`);
}
choixAtelier.addEventListener('change', () => void actualiser());

liste.addEventListener('click', (evenement) => {
    if (!(evenement.target instanceof Element)) return;

    const bouton = evenement.target.closest('button.prendre');
    const numero = bouton?.closest('li')?.dataset.numero;

    if (numero !== undefined) void prendreEnCharge(numero);
});

void actualiser();
