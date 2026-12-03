// Tests fournis — fiche 3 « Objets, unions et rétrécissement » : npx vitest run tests/f3
import { describe, expect, it } from 'vitest';
import { estTermine, libelleStatut, poidsDe, transitionAutorisee } from '../src/reparations';
import type { ObjetDepose } from '../src/types';

const objet = (statut: ObjetDepose['statut']): ObjetDepose => ({
    numero: 'V-02',
    atelier: 'velos',
    visiteur: 'Hugo L.',
    objet: 'VTT enfant',
    panne: 'Chaîne qui saute',
    arrivee: '14:30',
    enLigne: false,
    statut,
});

describe('fiche 3 — statuts en union discriminée', () => {
    it('libelleStatut traite les cinq statuts (aucun « undefined »)', () => {
        expect(libelleStatut({ type: 'en-attente' })).toBe('En attente');
        expect(libelleStatut({ type: 'en-cours', reparateur: 'Inès M.', depuis: '15:25' })).toBe(
            'En cours (Inès M.)',
        );
        expect(libelleStatut({ type: 'repare', constat: 'ok' })).toBe('Réparé');
        expect(
            libelleStatut({
                type: 'non-reparable',
                constat: 'moteur grillé',
                conseil: 'recyclerie',
            }),
        ).toBe('Non réparable');
        expect(
            libelleStatut({ type: 'a-revenir', constat: 'usée', piece: 'chaîne 6 vitesses' }),
        ).toBe('À revenir avec une pièce (chaîne 6 vitesses)');
    });

    it('transitionAutorisee applique RG-01', () => {
        expect(transitionAutorisee('en-attente', 'en-cours')).toBe(true);
        expect(transitionAutorisee('en-cours', 'en-attente')).toBe(true);
        expect(transitionAutorisee('en-cours', 'a-revenir')).toBe(true);
        expect(transitionAutorisee('en-attente', 'repare')).toBe(false);
        expect(transitionAutorisee('repare', 'en-attente')).toBe(false);
        expect(transitionAutorisee('a-revenir', 'en-cours')).toBe(false);
    });

    it('estTermine : les trois statuts de fin', () => {
        expect(estTermine({ type: 'repare', constat: 'ok' })).toBe(true);
        expect(estTermine({ type: 'a-revenir', constat: 'usée', piece: 'chaîne' })).toBe(true);
        expect(estTermine({ type: 'en-cours', reparateur: 'Inès M.', depuis: '15:25' })).toBe(
            false,
        );
    });

    it('poidsDe ne lit le poids que là où il existe', () => {
        expect(poidsDe(objet({ type: 'repare', constat: 'ok', poidsKg: 1.6 }))).toBe(1.6);
        expect(poidsDe(objet({ type: 'repare', constat: 'ok' }))).toBeUndefined();
        expect(poidsDe(objet({ type: 'en-attente' }))).toBeUndefined();
    });
});
