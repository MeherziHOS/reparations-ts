// Fonctions du module des réparations (version JavaScript de départ).
export type Atelier = 'electromenager' | 'textiles' | 'velos';

export const LIBELLES_ATELIERS = {
    electromenager: 'Petit électroménager',
    textiles: 'Vêtements et textiles',
    velos: 'Vélos',
} as const satisfies Record<Atelier, string>;

export const LETTRES = {
    electromenager: 'E',
    textiles: 'T',
    velos: 'V',
} as const satisfies Record<Atelier, string>;

export type Conseil = 'dechetterie' | 'recyclerie' | 'pieces';
export type Statut =
    | { readonly type: 'en-attente' }
    | { readonly type: 'en-cours'; readonly reparateur: string; readonly depuis: string }
    | { readonly type: 'repare'; readonly constat: string; readonly poidsKg?: number }
    | {
          readonly type: 'non-reparable';
          readonly constat: string;
          readonly conseil: Conseil;
          readonly poidsKg?: number;
      }
    | { readonly type: 'a-revenir'; readonly constat: string; readonly piece: string };

export type TypeStatut = Statut['type'];

export interface ObjetDepose {
    readonly numero: string;
    readonly atelier: Atelier;
    readonly visiteur: string;
    readonly objet: string;
    readonly panne: string;
    readonly arrivee: string;
    readonly enLigne: boolean;
    readonly statut: Statut;
}

// "V-07" : lettre de l'atelier, tiret, rang sur deux chiffres (RG-07).
export function formaterNumero(lettre: string, rang: number): string {
    return lettre + '-' + String(rang).padStart(2, '0');
}

// Minutes depuis minuit pour une heure "HH:MM".
export function enMinutes(heure: string): number {
    const [h, m] = heure.split(':').map(Number);

    if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) {
        throw new Error(`Heure invalide : ${heure}`);
    }

    return h * 60 + m;
}

// Minutes écoulées entre deux heures "HH:MM".
export function minutesEntre(debut: string, fin: string): number {
    return enMinutes(fin) - enMinutes(debut);
}

// Attente estimée pour une nouvelle arrivée, en minutes.
export function attenteEstimee(
    personnes: number,
    reparateurs: number,
    minutesParObjet = 20,
): number {
    if (reparateurs <= 0) return 0;

    return Math.ceil(personnes / reparateurs) * minutesParObjet;
}

// Total des kilos évités.
export function totalKilos(poids: readonly (number | undefined)[]): number {
    let total = 0;

    for (const p of poids) {
        total += p ?? 0;
    }

    return Math.round(total * 10) / 10;
}

// "2,2 kg"
export function formaterPoids(kg: number): string {
    return kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' kg';
}

export function verifierExhaustivite(valeur: never): never {
    throw new Error(`Cas non traité : ${JSON.stringify(valeur)}`);
}

// Le libellé d'un statut.
export function libelleStatut(statut: Statut): string {
    switch (statut.type) {
        case 'en-attente':
            return 'En attente';

        case 'en-cours':
            return `En cours (${statut.reparateur})`;

        case 'repare':
            return 'Réparé';

        case 'non-reparable':
            return 'Non réparable';

        case 'a-revenir':
            return `À revenir avec une pièce (${statut.piece})`;

        default:
            return verifierExhaustivite(statut);
    }
}

const TRANSITIONS: Readonly<Record<TypeStatut, readonly TypeStatut[]>> = {
    'en-attente': ['en-cours'],
    'en-cours': ['en-attente', 'repare', 'non-reparable', 'a-revenir'],
    repare: [],
    'non-reparable': [],
    'a-revenir': [],
};
export function transitionAutorisee(de: TypeStatut, vers: TypeStatut): boolean {
    return TRANSITIONS[de].includes(vers);
}
export function estTermine(statut: Statut): boolean {
    return TRANSITIONS[statut.type].length === 0;
}

export function poidsDe(objet: ObjetDepose): number | undefined {
    const { statut } = objet;

    return statut.type === 'repare' || statut.type === 'non-reparable' ? statut.poidsKg : undefined;
}

export type Resultat<T, E = string> =
    { readonly ok: true; readonly valeur: T } | { readonly ok: false; readonly erreur: E };

export function succes<T>(valeur: T): Resultat<T, never> {
    return { ok: true, valeur };
}

export function echec<E>(erreur: E): Resultat<never, E> {
    return { ok: false, erreur };
}

export type ErreurFile =
    | {
          readonly code: 'introuvable';
          readonly numero: string;
      }
    | {
          readonly code: 'deja-en-cours';
          readonly numero: string;
      }
    | {
          readonly code: 'transition-interdite';
          readonly de: TypeStatut;
          readonly vers: TypeStatut;
      };

export function changerStatut(
    objet: ObjetDepose,
    statut: Statut,
): Resultat<ObjetDepose, ErreurFile> {
    if (!transitionAutorisee(objet.statut.type, statut.type)) {
        return echec({
            code: 'transition-interdite',
            de: objet.statut.type,
            vers: statut.type,
        });
    }

    return succes({ ...objet, statut });
}

export function prendreEnCharge(
    file: readonly ObjetDepose[],
    numero: string,
    reparateur: string,
    heure: string,
): Resultat<ObjetDepose[], ErreurFile> {
    const objet = file.find((o) => o.numero === numero);
    if (objet === undefined) {
        return echec({ code: 'introuvable', numero });
    }

    const dejaEnCours = file.find(
        (o) => o.statut.type === 'en-cours' && o.statut.reparateur === reparateur,
    );

    if (dejaEnCours !== undefined) {
        return echec({
            code: 'deja-en-cours',
            numero: dejaEnCours.numero,
        });
    }

    const resultat = changerStatut(objet, {
        type: 'en-cours',
        reparateur,
        depuis: heure,
    });

    if (!resultat.ok) {
        return resultat;
    }

    return succes(file.map((o) => (o.numero === numero ? resultat.valeur : o)));
}

export function grouperParAtelier(objets: readonly ObjetDepose[]): Record<Atelier, ObjetDepose[]> {
    const groupes: Record<Atelier, ObjetDepose[]> = {
        electromenager: [],
        textiles: [],
        velos: [],
    };

    for (const objet of objets) {
        groupes[objet.atelier].push(objet);
    }

    return groupes;
}

export function premier<T>(liste: readonly T[]): T | undefined {
    return liste[0];
}

export function trierPar<T>(liste: readonly T[], cle: (element: T) => string): T[] {
    return [...liste].sort((a, b) => cle(a).localeCompare(cle(b), 'fr'));
}

export function compterPar<T, K extends string>(
    liste: readonly T[],
    cle: (element: T) => K,
): Partial<Record<K, number>> {
    const comptes: Partial<Record<K, number>> = {};

    for (const element of liste) {
        const k = cle(element);
        comptes[k] = (comptes[k] ?? 0) + 1;
    }

    return comptes;
}

export function bilan(objets: readonly ObjetDepose[]): Record<TypeStatut, number> {
    const comptes = compterPar(objets, (o) => o.statut.type);

    return {
        'en-attente': comptes['en-attente'] ?? 0,
        'en-cours': comptes['en-cours'] ?? 0,
        repare: comptes.repare ?? 0,
        'non-reparable': comptes['non-reparable'] ?? 0,
        'a-revenir': comptes['a-revenir'] ?? 0,
    };
}
