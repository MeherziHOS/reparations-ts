import type { Atelier, Conseil, ObjetDepose, Statut } from './types';
import { ATELIERS } from './types';

export function estObjet(valeur: unknown): valeur is Record<string, unknown> {
    return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

function estTexte(valeur: unknown): valeur is string {
    return typeof valeur === 'string' && valeur.trim().length > 0;
}

function estPoidsFacultatif(valeur: unknown): valeur is number | undefined {
    return valeur === undefined || (typeof valeur === 'number' && valeur >= 0.1 && valeur <= 50);
}

function estHeure(valeur: unknown): valeur is string {
    return typeof valeur === 'string' && /^\d{2}:\d{2}$/.test(valeur);
}

export function estAtelier(valeur: unknown): valeur is Atelier {
    return ATELIERS.some((atelier) => atelier === valeur);
}

function estConseil(valeur: unknown): valeur is Conseil {
    return valeur === 'dechetterie' || valeur === 'recyclerie' || valeur === 'pieces';
}
export function estStatut(valeur: unknown): valeur is Statut {
    if (!estObjet(valeur)) return false;

    switch (valeur.type) {
        case 'en-attente':
            return true;

        case 'en-cours':
            return estTexte(valeur.reparateur) && estHeure(valeur.depuis);

        case 'repare':
            return estTexte(valeur.constat) && estPoidsFacultatif(valeur.poidsKg);

        case 'non-reparable':
            return (
                estTexte(valeur.constat) &&
                estConseil(valeur.conseil) &&
                estPoidsFacultatif(valeur.poidsKg)
            );

        case 'a-revenir':
            return estTexte(valeur.constat) && estTexte(valeur.piece);

        default:
            return false;
    }
}
export function estObjetDepose(valeur: unknown): valeur is ObjetDepose {
    return (
        estObjet(valeur) &&
        typeof valeur.numero === 'string' &&
        /^[ETV]-\d{2}$/.test(valeur.numero) &&
        estAtelier(valeur.atelier) &&
        estTexte(valeur.visiteur) &&
        estTexte(valeur.objet) &&
        estTexte(valeur.panne) &&
        estHeure(valeur.arrivee) &&
        typeof valeur.enLigne === 'boolean' &&
        estStatut(valeur.statut)
    );
}
export function lireObjets(donnees: readonly unknown[]): {
    objets: ObjetDepose[];
    ignores: string[];
} {
    const objets: ObjetDepose[] = [];
    const ignores: string[] = [];

    for (const element of donnees) {
        if (estObjetDepose(element)) {
            objets.push(element);
        } else {
            ignores.push(
                estObjet(element) && typeof element.numero === 'string' ? element.numero : '?',
            );
        }
    }

    return { objets, ignores };
}
