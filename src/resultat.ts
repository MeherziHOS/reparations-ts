import type { Resultat } from './types';

export function succes<T>(valeur: T): Resultat<T, never> {
    return { ok: true, valeur };
}

export function echec<E>(erreur: E): Resultat<never, E> {
    return { ok: false, erreur };
}
