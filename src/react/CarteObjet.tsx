import type { ObjetDepose } from '../types';
import { libelleStatut } from '../reparations';

interface CarteObjetProps {
    objet: ObjetDepose;
    onPrendre?: (numero: string) => void;
}

export function CarteObjet({ objet, onPrendre }: CarteObjetProps) {
    return (
        <li className="carte">
            <h3>
                {objet.numero} · {objet.objet}
            </h3>

            <p>{objet.visiteur}</p>
            <p className="panne">{objet.panne}</p>

            <p className={`statut statut-${objet.statut.type}`}>{libelleStatut(objet.statut)}</p>

            {objet.enLigne && <span className="badge">🌐 Demande en ligne</span>}

            {onPrendre !== undefined && objet.statut.type === 'en-attente' && (
                <button type="button" className="prendre" onClick={() => onPrendre(objet.numero)}>
                    Prendre en charge
                </button>
            )}
        </li>
    );
}
