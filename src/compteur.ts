import type { Atelier } from './types';
import { LETTRES } from './types';
import { formaterNumero } from './reparations';

export interface GenerateurNumeros {
    suivant(atelier: Atelier): string;
}

export class CompteurPassages implements GenerateurNumeros {
    private readonly derniers: Record<Atelier, number>;

    constructor(
        derniers: Readonly<Record<Atelier, number>> = {
            electromenager: 0,
            textiles: 0,
            velos: 0,
        },
    ) {
        this.derniers = { ...derniers };
    }

    suivant(atelier: Atelier): string {
        this.derniers[atelier] += 1;

        return formaterNumero(LETTRES[atelier], this.derniers[atelier]);
    }

    dernier(atelier: Atelier): number {
        return this.derniers[atelier];
    }
}
