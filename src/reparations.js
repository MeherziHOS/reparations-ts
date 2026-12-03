// Fonctions du module des réparations (version JavaScript de départ).

// "V-07" : lettre de l'atelier, tiret, rang sur deux chiffres (RG-07).
export function formaterNumero(lettre, rang) {
    return lettre + '-' + String(rang).padStart(2, '0');
}

// Minutes depuis minuit pour une heure "HH:MM".
export function enMinutes(heure) {
    const [h, m] = heure.split(':');
    return h * 60 + m;
}

// Minutes écoulées entre deux heures "HH:MM".
export function minutesEntre(debut, fin) {
    return enMinutes(fin) - enMinutes(debut);
}

// Attente estimée pour une nouvelle arrivée, en minutes.
export function attenteEstimee(personnes, reparateurs, minutesParObjet = 20) {
    return Math.ceil(personnes / reparateurs) * minutesParObjet;
}

// Total des kilos évités.
export function totalKilos(objets) {
    let total = 0;
    for (const objet of objets) {
        total = total + objet.statut.poidsKg;
    }
    return total;
}

// "2,2 kg"
export function formaterPoids(kg) {
    return kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' kg';
}

// Le libellé d'un statut.
export function libelleStatut(statut) {
    if (statut.type === 'en-attente') {
        return 'En attente';
    } else if (statut.type === 'en-cours') {
        return 'En cours (' + statut.reparateur + ')';
    } else if (statut.type === 'repare') {
        return 'Réparé';
    } else if (statut.type === 'non-reparable') {
        return 'Non réparable';
    }
}
