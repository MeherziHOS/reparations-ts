import type { ReactNode } from 'react';
import type { ObjetDepose } from '../types';
import { CarteObjet } from './CarteObjet';

interface ListeObjetsProps {
    objets: readonly ObjetDepose[];
    onPrendre?: (numero: string) => void;
    children?: ReactNode;
}

export function ListeObjets({ objets, onPrendre, children }: ListeObjetsProps) {
    if (objets.length === 0) return <p>{children}</p>;

    return (
        <ul className="file">
            {objets.map((objet) => (
                <CarteObjet key={objet.numero} objet={objet} onPrendre={onPrendre} />
            ))}
        </ul>
    );
}
