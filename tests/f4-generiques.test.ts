// Tests fournis — fiche 4 « Génériques et types utilitaires » : npx vitest run tests/f4
import { describe, expect, it } from 'vitest';
import {
    bilan,
    changerStatut,
    compterPar,
    grouperParAtelier,
    premier,
    prendreEnCharge,
    trierPar,
} from '../src/reparations';
import type { ObjetDepose } from '../src/types';

const base = { visiteur: 'Nora E.', objet: 'Vélo de ville', panne: 'Éclairage', enLigne: false };
const file: ObjetDepose[] = [
    {
        ...base,
        numero: 'V-03',
        atelier: 'velos',
        arrivee: '14:55',
        statut: { type: 'en-cours', reparateur: 'Inès M.', depuis: '15:25' },
    },
    { ...base, numero: 'V-04', atelier: 'velos', arrivee: '15:10', statut: { type: 'en-attente' } },
    { ...base, numero: 'V-05', atelier: 'velos', arrivee: '15:22', statut: { type: 'en-attente' } },
    {
        ...base,
        numero: 'E-01',
        atelier: 'electromenager',
        arrivee: '14:05',
        statut: { type: 'repare', constat: 'ok' },
    },
];

describe('fiche 4 — Resultat, génériques, Record', () => {
    it('changerStatut renvoie un Resultat et ne modifie pas l’objet', () => {
        const [, enAttente] = file;
        if (enAttente === undefined) throw new Error('jeu d’essai');
        const ok = changerStatut(enAttente, {
            type: 'en-cours',
            reparateur: 'Paul D.',
            depuis: '15:40',
        });
        expect(ok.ok).toBe(true);
        expect(enAttente.statut.type).toBe('en-attente');
        const refuse = changerStatut(enAttente, { type: 'repare', constat: 'ok' });
        expect(refuse).toEqual({
            ok: false,
            erreur: { code: 'transition-interdite', de: 'en-attente', vers: 'repare' },
        });
    });

    it('prendreEnCharge applique RG-02 et renvoie une nouvelle file', () => {
        const r = prendreEnCharge(file, 'V-04', 'Paul D.', '15:40');
        expect(r.ok).toBe(true);
        if (r.ok) {
            expect(r.valeur).not.toBe(file);
            expect(r.valeur.find((o) => o.numero === 'V-04')?.statut).toEqual({
                type: 'en-cours',
                reparateur: 'Paul D.',
                depuis: '15:40',
            });
        }
        expect(prendreEnCharge(file, 'V-05', 'Inès M.', '15:40')).toEqual({
            ok: false,
            erreur: { code: 'deja-en-cours', numero: 'V-03' },
        });
        expect(prendreEnCharge(file, 'V-99', 'Paul D.', '15:40')).toEqual({
            ok: false,
            erreur: { code: 'introuvable', numero: 'V-99' },
        });
        expect(file[1]?.statut.type).toBe('en-attente');
    });

    it('grouperParAtelier donne une liste à chaque atelier, même vide', () => {
        const groupes = grouperParAtelier(file);
        expect(groupes.velos.map((o) => o.numero)).toEqual(['V-03', 'V-04', 'V-05']);
        expect(groupes.electromenager).toHaveLength(1);
        expect(groupes.textiles).toEqual([]);
    });

    it('premier, trierPar et compterPar sont génériques', () => {
        expect(premier([3, 1, 2])).toBe(3);
        expect(premier<string>([])).toBeUndefined();
        expect(trierPar(file, (o) => o.arrivee).map((o) => o.numero)).toEqual([
            'E-01',
            'V-03',
            'V-04',
            'V-05',
        ]);
        expect(trierPar(['Éric', 'Zoé', 'Ali'], (n) => n)).toEqual(['Ali', 'Éric', 'Zoé']);
        expect(compterPar(['a', 'b', 'a'], (x) => x)).toEqual({ a: 2, b: 1 });
    });

    it('bilan compte chaque statut, zéro compris', () => {
        expect(bilan(file)).toEqual({
            'en-attente': 2,
            'en-cours': 1,
            repare: 1,
            'non-reparable': 0,
            'a-revenir': 0,
        });
    });
});
