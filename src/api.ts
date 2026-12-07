import type { Atelier, ObjetDepose, Resultat, Statut } from './types';
import { echec, succes } from './resultat';
import { estObjet, estObjetDepose, lireObjets } from './validation';
import { verifierExhaustivite } from './reparations';

export type ErreurApi =
    | { readonly type: 'reseau' }
    | {
          readonly type: 'http';
          readonly statut: number;
          readonly message: string;
      }
    | { readonly type: 'format' };

export interface FileChargee {
    readonly objets: ObjetDepose[];
    readonly ignores: string[];
}
async function lireMessage(reponse: Response): Promise<string> {
    try {
        const corps: unknown = await reponse.json();

        if (estObjet(corps) && typeof corps.message === 'string') {
            return corps.message;
        }
    } catch {
        // Corps vide ou illisible
    }

    return `Erreur ${reponse.status}`;
}
async function demander(
    adresse: string,
    options?: RequestInit,
): Promise<Resultat<unknown, ErreurApi>> {
    let reponse: Response;

    try {
        reponse = await fetch(adresse, options);
    } catch {
        return echec({ type: 'reseau' });
    }

    if (!reponse.ok) {
        return echec({
            type: 'http',
            statut: reponse.status,
            message: await lireMessage(reponse),
        });
    }

    try {
        const donnees: unknown = await reponse.json();
        return succes(donnees);
    } catch {
        return echec({ type: 'format' });
    }
}
export async function chargerFile(atelier?: Atelier): Promise<Resultat<FileChargee, ErreurApi>> {
    const reponse = await demander(
        atelier === undefined ? '/api/objets' : `/api/objets?atelier=${atelier}`,
    );

    if (!reponse.ok) return reponse;

    if (!Array.isArray(reponse.valeur)) {
        return echec({ type: 'format' });
    }

    return succes(lireObjets(reponse.valeur));
}
export async function envoyerStatut(
    numero: string,
    statut: Statut,
): Promise<Resultat<ObjetDepose, ErreurApi>> {
    const reponse = await demander(`/api/objets/${encodeURIComponent(numero)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut }),
    });

    if (!reponse.ok) return reponse;

    return estObjetDepose(reponse.valeur) ? succes(reponse.valeur) : echec({ type: 'format' });
}
export function messageErreur(erreur: ErreurApi): string {
    switch (erreur.type) {
        case 'reseau':
            return 'Pas de réseau : vérifiez la connexion, puis réessayez.';

        case 'http':
            return erreur.statut >= 500
                ? 'Le serveur rencontre un problème. Réessayez dans un instant.'
                : erreur.message;

        case 'format':
            return 'Réponse inattendue du serveur.';

        default:
            return verifierExhaustivite(erreur);
    }
}
