import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Atelier, ObjetDepose } from '../types';
import { ATELIERS, LIBELLES_ATELIERS } from '../types';
import { chargerFile, envoyerStatut, messageErreur } from '../api';
import { estAtelier } from '../validation';
import { HEURE_ATELIER } from '../affichage';
import { ListeObjets } from './ListeObjets';

type Etat =
    | { type: 'chargement' }
    | { type: 'erreur'; message: string }
    | { type: 'pret'; objets: ObjetDepose[]; ignores: string[] };
export function App() {
    const [atelier, setAtelier] = useState<Atelier>('velos');

    const [etat, setEtat] = useState<Etat>({
        type: 'chargement',
    });

    const [version, setVersion] = useState(0);
    useEffect(() => {
        let annule = false;

        setEtat({ type: 'chargement' });

        void chargerFile(atelier).then((resultat) => {
            if (annule) return;

            setEtat(
                resultat.ok
                    ? { type: 'pret', ...resultat.valeur }
                    : {
                          type: 'erreur',
                          message: messageErreur(resultat.erreur),
                      },
            );
        });

        return () => {
            annule = true;
        };
    }, [atelier, version]);
    function changerAtelier(evenement: ChangeEvent<HTMLSelectElement>) {
        const valeur = evenement.target.value;

        if (estAtelier(valeur)) {
            setAtelier(valeur);
        }
    }
    async function prendre(numero: string) {
        const resultat = await envoyerStatut(numero, {
            type: 'en-cours',
            reparateur: 'Paul D.',
            depuis: HEURE_ATELIER,
        });

        if (!resultat.ok) {
            setEtat({
                type: 'erreur',
                message: messageErreur(resultat.erreur),
            });

            return;
        }

        setVersion((v) => v + 1);
    }
    return (
        <main>
            <h1>Espace bénévoles (React)</h1>
            <label htmlFor="atelier">Votre atelier</label>{' '}
            <select id="atelier" value={atelier} onChange={changerAtelier}>
                {ATELIERS.map((a) => (
                    <option key={a} value={a}>
                        {LIBELLES_ATELIERS[a]}
                    </option>
                ))}
            </select>
            {etat.type === 'chargement' && <p role="status">Chargement de la file…</p>}
            {etat.type === 'erreur' && (
                <p role="status" className="erreur">
                    {etat.message}
                </p>
            )}
            {etat.type === 'pret' && (
                <>
                    {etat.ignores.length > 0 && (
                        <p role="status">{etat.ignores.length} objet(s) ignoré(s).</p>
                    )}

                    <ListeObjets objets={etat.objets} onPrendre={(numero) => void prendre(numero)}>
                        Personne n’attend à votre atelier.
                    </ListeObjets>
                </>
            )}
        </main>
    );
}
