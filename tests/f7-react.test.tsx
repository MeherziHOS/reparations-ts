// Tests fournis — fiche 7 « TypeScript et React » : npx vitest run tests/f7
// Les composants sont rendus en texte HTML (react-dom/server) : aucun navigateur n'est nécessaire.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CarteObjet } from '../src/react/CarteObjet';
import { ListeObjets } from '../src/react/ListeObjets';
import type { ObjetDepose } from '../src/types';

const enAttente: ObjetDepose = {
    numero: 'V-07',
    atelier: 'velos',
    visiteur: 'Amina R.',
    objet: 'Vélo enfant',
    panne: 'Pneu arrière à plat',
    arrivee: '15:33',
    enLigne: true,
    statut: { type: 'en-attente' },
};
const repare: ObjetDepose = {
    ...enAttente,
    numero: 'V-01',
    enLigne: false,
    statut: { type: 'repare', constat: 'ok' },
};

describe('fiche 7 — composants React typés', () => {
    it('CarteObjet affiche le numéro, l’objet, le statut et le badge en ligne', () => {
        const html = renderToStaticMarkup(
            <CarteObjet objet={enAttente} onPrendre={() => undefined} />,
        );
        expect(html).toContain('V-07');
        expect(html).toContain('Vélo enfant');
        expect(html).toContain('En attente');
        expect(html).toContain('Demande en ligne');
        expect(html).toContain('Prendre en charge');
    });

    it('pas de bouton sans onPrendre, ni pour un objet terminé', () => {
        expect(renderToStaticMarkup(<CarteObjet objet={enAttente} />)).not.toContain(
            'Prendre en charge',
        );
        expect(
            renderToStaticMarkup(<CarteObjet objet={repare} onPrendre={() => undefined} />),
        ).not.toContain('Prendre en charge');
    });

    it('ListeObjets : une carte par objet, ou le message reçu en children', () => {
        const html = renderToStaticMarkup(<ListeObjets objets={[enAttente, repare]} />);
        expect(html.match(/<li/g)).toHaveLength(2);
        expect(
            renderToStaticMarkup(<ListeObjets objets={[]}>Personne n’attend.</ListeObjets>),
        ).toContain('Personne n’attend.');
    });
});
