// Tests fournis — fiche 6 « Typer la frontière » : npx vitest run tests/f6
// fetch est remplacé par une fausse fonction : aucun serveur n'est nécessaire.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chargerFile, envoyerStatut, messageErreur } from '../src/api';
import { estObjetDepose, estStatut, lireObjets } from '../src/validation';

const valide = {
    numero: 'V-04',
    atelier: 'velos',
    visiteur: 'Jean-Baptiste N.',
    objet: 'Vélo de course',
    panne: 'Dérailleur',
    arrivee: '15:10',
    enLigne: true,
    statut: { type: 'en-attente' },
};

function repondre(statut: number, corps: unknown) {
    const faux = vi.fn(() =>
        Promise.resolve(new Response(JSON.stringify(corps), { status: statut })),
    );
    vi.stubGlobal('fetch', faux);
    return faux;
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('fiche 6 — gardes de type', () => {
    it('estStatut et estObjetDepose acceptent les données bien formées', () => {
        expect(estStatut({ type: 'a-revenir', constat: 'usée', piece: 'chaîne' })).toBe(true);
        expect(estObjetDepose(valide)).toBe(true);
    });

    it('et refusent le reste', () => {
        expect(estStatut({ type: 'a-revenir', constat: 'usée' })).toBe(false);
        expect(estStatut({ type: 'repare', constat: 'ok', poidsKg: '1,6' })).toBe(false);
        expect(estStatut('repare')).toBe(false);
        expect(estObjetDepose({ ...valide, enLigne: 'oui' })).toBe(false);
        expect(estObjetDepose({ ...valide, atelier: 'informatique' })).toBe(false);
        expect(estObjetDepose(null)).toBe(false);
    });

    it('lireObjets garde les objets valides et note les autres', () => {
        expect(lireObjets([valide, { ...valide, numero: 'T-03', enLigne: 'oui' }, 42])).toEqual({
            objets: [valide],
            ignores: ['T-03', '?'],
        });
    });
});

describe('fiche 6 — client d’API typé', () => {
    it('chargerFile interroge la bonne adresse et valide la réponse', async () => {
        const faux = repondre(200, [valide, { numero: 'T-03' }]);
        const r = await chargerFile('velos');
        expect(faux).toHaveBeenCalledWith('/api/objets?atelier=velos', undefined);
        expect(r).toEqual({ ok: true, valeur: { objets: [valide], ignores: ['T-03'] } });
    });

    it('chargerFile distingue erreur HTTP, format et réseau', async () => {
        repondre(400, { message: 'Atelier inconnu : x' });
        expect(await chargerFile()).toEqual({
            ok: false,
            erreur: { type: 'http', statut: 400, message: 'Atelier inconnu : x' },
        });
        repondre(200, { objets: [] });
        expect(await chargerFile()).toEqual({ ok: false, erreur: { type: 'format' } });
        vi.stubGlobal(
            'fetch',
            vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
        );
        expect(await chargerFile()).toEqual({ ok: false, erreur: { type: 'reseau' } });
    });

    it('envoyerStatut envoie un PATCH en JSON et vérifie l’objet renvoyé', async () => {
        const modifie = {
            ...valide,
            statut: { type: 'en-cours', reparateur: 'Paul D.', depuis: '15:40' },
        };
        const faux = repondre(200, modifie);
        const r = await envoyerStatut('V-04', {
            type: 'en-cours',
            reparateur: 'Paul D.',
            depuis: '15:40',
        });
        expect(r).toEqual({ ok: true, valeur: modifie });
        const [adresse, options] = faux.mock.calls[0] as unknown as [string, RequestInit];
        expect(adresse).toBe('/api/objets/V-04');
        expect(options.method).toBe('PATCH');
        expect(JSON.parse(String(options.body))).toEqual({
            statut: { type: 'en-cours', reparateur: 'Paul D.', depuis: '15:40' },
        });
        repondre(409, { message: 'Paul D. a déjà un objet en cours (V-03).' });
        expect(
            await envoyerStatut('V-05', {
                type: 'en-cours',
                reparateur: 'Paul D.',
                depuis: '15:40',
            }),
        ).toEqual({
            ok: false,
            erreur: {
                type: 'http',
                statut: 409,
                message: 'Paul D. a déjà un objet en cours (V-03).',
            },
        });
    });

    it('messageErreur a un message pour chaque erreur', () => {
        expect(messageErreur({ type: 'reseau' })).toMatch(/réseau/);
        expect(messageErreur({ type: 'http', statut: 500, message: 'x' })).toMatch(/serveur/);
        expect(messageErreur({ type: 'http', statut: 409, message: 'Déjà en cours' })).toBe(
            'Déjà en cours',
        );
        expect(messageErreur({ type: 'format' })).toMatch(/inattendue/);
    });
});
