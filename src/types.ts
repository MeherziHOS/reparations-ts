export type Atelier = 'electromenager' | 'textiles' | 'velos';
export const ATELIERS = [
    'electromenager',
    'textiles',
    'velos',
] as const satisfies readonly Atelier[];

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

export type Resultat<T, E = string> =
    { readonly ok: true; readonly valeur: T } | { readonly ok: false; readonly erreur: E };
