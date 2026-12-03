// Tests fournis — fiche 2 « Types de base et fonctions » : à lancer avec  npx vitest run tests/f2
import { describe, expect, it } from 'vitest';
import {
    attenteEstimee,
    enMinutes,
    formaterNumero,
    formaterPoids,
    minutesEntre,
    totalKilos,
} from '../src/reparations';

describe('fiche 2 — fonctions typées', () => {
    it('formaterNumero : lettre, tiret, deux chiffres (RG-07)', () => {
        expect(formaterNumero('V', 7)).toBe('V-07');
        expect(formaterNumero('E', 12)).toBe('E-12');
    });

    it('enMinutes et minutesEntre calculent avec des nombres, pas des textes', () => {
        expect(enMinutes('14:05')).toBe(845);
        expect(minutesEntre('14:05', '15:40')).toBe(95);
        expect(minutesEntre('15:39', '15:40')).toBe(1);
    });

    it('enMinutes refuse une heure mal écrite', () => {
        expect(() => enMinutes('15h40')).toThrow();
    });

    it('attenteEstimee : par réparateur, 20 minutes par objet par défaut', () => {
        expect(attenteEstimee(6, 2)).toBe(60);
        expect(attenteEstimee(5, 2)).toBe(60);
        expect(attenteEstimee(3, 1, 15)).toBe(45);
        expect(attenteEstimee(4, 0)).toBe(0);
    });

    it('totalKilos ignore les poids absents (jamais NaN)', () => {
        expect(totalKilos([1.6, undefined, 0.6])).toBe(2.2);
        expect(totalKilos([])).toBe(0);
    });

    it('formaterPoids écrit le poids à la française', () => {
        expect(formaterPoids(2.2)).toBe('2,2 kg');
        expect(formaterPoids(0)).toBe('0 kg');
    });
});
