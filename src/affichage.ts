// Affichage de la file d'attente (version JavaScript de départ).
import type { ObjetDepose } from './types';
import { libelleStatut, minutesEntre } from './reparations.js';

export function element<T extends Element>(selecteur: string, sorte: new () => T): T {
    const trouve = document.querySelector(selecteur);

    if (!(trouve instanceof sorte)) {
        throw new Error(`Élément introuvable ou d'une autre sorte : ${selecteur}`);
    }

    return trouve;
}

// L'heure de l'atelier (figée, comme dans l'API locale).
export const HEURE_ATELIER = '15:40';

// Une carte de la file : numéro, objet, visiteur, panne, statut.
export function creerCarte(objet: ObjetDepose): HTMLLIElement {
    const carte = document.createElement('li');
    carte.className = 'carte';
    carte.dataset.numero = objet.numero;

    const titre = document.createElement('h3');
    titre.textContent = objet.numero + ' · ' + objet.objet;

    const visiteur = document.createElement('p');
    const attente = minutesEntre(objet.arrivee, HEURE_ATELIER);
    visiteur.textContent =
        objet.visiteur +
        ' — arrivé(e) à ' +
        objet.arrivee.replace(':', ' h ') +
        ' (il y a ' +
        attente +
        ' min)';

    const panne = document.createElement('p');
    panne.className = 'panne';
    panne.textContent = objet.panne;

    const statut = document.createElement('p');
    statut.className = 'statut statut-' + objet.statut.type;
    statut.textContent = libelleStatut(objet.statut);

    carte.append(titre, visiteur, panne, statut);

    if (objet.enLigne) {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = '🌐 Demande en ligne';
        carte.append(badge);
    }
    if (objet.statut.type === 'en-attente') {
        const bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'prendre';
        bouton.textContent = 'Prendre en charge';
        carte.append(bouton);
    }

    return carte;
}

// Reconstruit la liste à partir des données.
export function afficherFile(liste: HTMLUListElement, objets: readonly ObjetDepose[]): void {
    liste.replaceChildren(...objets.map(creerCarte));
}
export function annoncer(zone: HTMLElement, message: string, erreur = false): void {
    zone.textContent = message;
    zone.classList.toggle('erreur', erreur);
}
