// Appels à l'API locale (version JavaScript de départ).

// La file d'un atelier, dans l'ordre d'arrivée.
export async function chargerFile(atelier) {
    const reponse = await fetch('/api/objets?atelier=' + atelier);
    const objets = await reponse.json();
    return objets;
}
