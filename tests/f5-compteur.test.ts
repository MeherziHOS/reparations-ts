// Tests fournis — fiche 5 « Classes, interfaces et modules » : npx vitest run tests/f5
import { describe, expect, it } from 'vitest';
import { CompteurPassages } from '../src/compteur';
import type { GenerateurNumeros } from '../src/compteur';

describe('fiche 5 — la classe CompteurPassages', () => {
    it('distribue les numéros atelier par atelier (RG-07)', () => {
        const compteur = new CompteurPassages({ electromenager: 6, textiles: 3, velos: 9 });
        expect(compteur.suivant('velos')).toBe('V-10');
        expect(compteur.suivant('velos')).toBe('V-11');
        expect(compteur.suivant('textiles')).toBe('T-04');
        expect(compteur.dernier('velos')).toBe(11);
        expect(compteur.dernier('electromenager')).toBe(6);
    });

    it('part de zéro par défaut', () => {
        expect(new CompteurPassages().suivant('electromenager')).toBe('E-01');
    });

    it('ne modifie pas l’objet de départ qu’on lui donne', () => {
        const depart = { electromenager: 0, textiles: 0, velos: 0 };
        new CompteurPassages(depart).suivant('velos');
        expect(depart.velos).toBe(0);
    });

    it('respecte le contrat GenerateurNumeros', () => {
        const generateur: GenerateurNumeros = new CompteurPassages();
        expect(generateur.suivant('textiles')).toBe('T-01');
    });
});
