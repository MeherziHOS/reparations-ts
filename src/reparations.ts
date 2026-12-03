// Fonctions du module des réparations (version JavaScript de départ).

// "V-07" : lettre de l'atelier, tiret, rang sur deux chiffres (RG-07).
export function formaterNumero(lettre: string, rang: number): string {
    return lettre + '-' + String(rang).padStart(2, '0');
}

// Minutes depuis minuit pour une heure "HH:MM".
export function enMinutes(heure: string): number {
    const [h, m] = heure.split(':').map(Number);

    if (
        h === undefined ||
        m === undefined ||
        Number.isNaN(h) ||
        Number.isNaN(m)
    ) {
        throw new Error(`Heure invalide : ${heure}`);
    }

    return h * 60 + m;
}

// Minutes écoulées entre deux heures "HH:MM".
export function minutesEntre(debut: string, fin: string): number {
    return enMinutes(fin) - enMinutes(debut);
}

// Attente estimée pour une nouvelle arrivée, en minutes.
export function attenteEstimee(
    personnes: number,
    reparateurs: number,
    minutesParObjet = 20
): number {
    if (reparateurs <= 0) return 0;

    return Math.ceil(personnes / reparateurs) * minutesParObjet;
}

// Total des kilos évités.
export function totalKilos(
    poids: readonly (number | undefined)[]
): number {
    let total = 0;

    for (const p of poids) {
        total += p ?? 0;
    }

    return Math.round(total * 10) / 10;
}

// "2,2 kg"
export function formaterPoids(kg: number): string {
    return kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' kg';
}

// Le libellé d'un statut.
export function libelleStatut(statut: {
    type: string;
    reparateur?: string;
    piece?: string;
}): string {
    if (statut.type === 'en-attente') {
        return 'En attente';
    } else if (statut.type === 'en-cours') {
        return `En cours (${statut.reparateur ?? '?'})`;
    } else if (statut.type === 'repare') {
        return 'Réparé';
    } else if (statut.type === 'non-reparable') {
        return 'Non réparable';
    } else if (statut.type === 'a-revenir') {
        return `À revenir avec une pièce (${statut.piece ?? '?'})`;
    }

    return statut.type;
}
