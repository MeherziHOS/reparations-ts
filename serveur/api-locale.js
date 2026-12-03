/**
 * API locale de l'Espace bénévoles du Repair Café des Lilas — code de « l'équipe back » : NE PAS MODIFIER.
 *
 * Greffon Vite : l'API répond sur /api, à la même adresse que la page, avec `npm run dev` comme
 * avec `npm run preview`. Aucune base de données : les objets sont lus dans serveur/objets.json
 * et les changements restent en mémoire (ils disparaissent quand vous arrêtez le serveur).
 * L'heure de l'atelier est figée : samedi 7 novembre 2026, 15 h 40.
 *
 * Routes
 *   GET   /api/objets?atelier=velos   → 200 [objet, …] dans l'ordre d'arrivée ; 400 si l'atelier est inconnu
 *   GET   /api/objets/:numero         → 200 objet ; 404 { message }
 *   PATCH /api/objets/:numero         → 200 objet modifié ; corps JSON : { statut }
 *         400 { message } (corps illisible) ; 404 { message } ; 409 { message } (règle RG-01 ou RG-02)
 *   Un objet : { numero, atelier, visiteur, objet, panne, arrivee, enLigne, statut }
 *   (l'équipe back reprend d'anciennes données : un objet au moins n'a pas le format attendu).
 *
 * Simulation (pour vous entraîner aux cas difficiles), à ouvrir dans un autre onglet :
 *   /api/__simulation?panne=500       toutes les routes répondent 500
 *   /api/__simulation?panne=reseau    le serveur coupe la connexion (fetch échoue : TypeError)
 *   /api/__simulation?panne=aucune    retour à la normale
 *   /api/__simulation?latence=2000    délai de chaque réponse, en millisecondes (200 par défaut)
 *   /api/__simulation?reinitialiser=1 objets remis à l'état de départ
 */
import fs from 'node:fs';

const FICHIER = new URL('./objets.json', import.meta.url);
const ATELIERS = ['electromenager', 'textiles', 'velos'];
const FINS = ['repare', 'non-reparable', 'a-revenir'];
const CONSEILS = ['dechetterie', 'recyclerie', 'pieces'];
const HEURE_ATELIER = '15:40';

const lireDonnees = () => JSON.parse(fs.readFileSync(FICHIER, 'utf8'));
const simulation = { panne: 'aucune', latence: 200 };
let objets = lireDonnees();

function envoyer(res, statut, corps) {
    res.statusCode = statut;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(corps));
}

function lireCorps(req) {
    return new Promise((resoudre) => {
        let texte = '';
        req.on('data', (morceau) => (texte += morceau));
        req.on('end', () => {
            try {
                resoudre(JSON.parse(texte));
            } catch {
                resoudre(undefined);
            }
        });
    });
}

/** Statut bien formé ? (l'API vérifie toujours ce qu'elle reçoit, quel que soit le client). */
function statutValide(s) {
    if (typeof s !== 'object' || s === null) return false;
    const texte = (v) => typeof v === 'string' && v.trim().length > 0;
    const poids = (v) => v === undefined || (typeof v === 'number' && v >= 0.1 && v <= 50);
    switch (s.type) {
        case 'en-attente':
            return true;
        case 'en-cours':
            return texte(s.reparateur);
        case 'repare':
            return texte(s.constat) && poids(s.poidsKg);
        case 'non-reparable':
            return texte(s.constat) && CONSEILS.includes(s.conseil) && poids(s.poidsKg);
        case 'a-revenir':
            return texte(s.constat) && texte(s.piece);
        default:
            return false;
    }
}

/** RG-01 : en attente → en cours → (en attente | une fin) ; une fin ne se modifie plus. */
function transitionPermise(de, vers) {
    if (de === 'en-attente') return vers === 'en-cours';
    if (de === 'en-cours') return vers === 'en-attente' || FINS.includes(vers);
    return false;
}

async function traiter(req, res) {
    const adresse = new URL(req.url, 'http://localhost');
    const chemin = adresse.pathname.replace(/\/+$/, '');

    if (chemin === '/api/__simulation') {
        const p = adresse.searchParams;
        if (p.has('panne')) simulation.panne = p.get('panne');
        if (p.has('latence')) simulation.latence = Math.max(0, Number(p.get('latence')) || 0);
        if (p.has('reinitialiser')) objets = lireDonnees();
        return envoyer(res, 200, { ...simulation, objets: objets.length });
    }

    await new Promise((r) => setTimeout(r, simulation.latence));
    if (simulation.panne === 'reseau') return req.socket.destroy();
    if (simulation.panne === '500') {
        return envoyer(res, 500, {
            message: 'Le serveur rencontre un problème. Réessayez dans un instant.',
        });
    }

    if (chemin === '/api/objets' && req.method === 'GET') {
        const atelier = adresse.searchParams.get('atelier');
        if (atelier !== null && !ATELIERS.includes(atelier)) {
            return envoyer(res, 400, { message: `Atelier inconnu : ${atelier}` });
        }
        return envoyer(
            res,
            200,
            objets.filter((o) => atelier === null || o.atelier === atelier),
        );
    }

    const route = chemin.match(/^\/api\/objets\/([A-Z]-\d{2})$/);
    if (route) {
        const objet = objets.find((o) => o.numero === route[1]);
        if (!objet)
            return envoyer(res, 404, { message: `Aucun objet porte le numéro ${route[1]}.` });
        if (req.method === 'GET') return envoyer(res, 200, objet);
        if (req.method === 'PATCH') {
            const corps = await lireCorps(req);
            if (!corps || !statutValide(corps.statut)) {
                return envoyer(res, 400, {
                    message: 'Corps attendu : { "statut": { "type": … } } bien formé.',
                });
            }
            const statut =
                corps.statut.type === 'en-cours'
                    ? {
                          type: 'en-cours',
                          reparateur: corps.statut.reparateur,
                          depuis: HEURE_ATELIER,
                      }
                    : corps.statut;
            const de = objet.statut?.type;
            if (!transitionPermise(de, statut.type)) {
                return envoyer(res, 409, {
                    message: `Un objet « ${de} » ne peut pas passer à « ${statut.type} ».`,
                });
            }
            if (statut.type === 'en-cours') {
                const autre = objets.find(
                    (o) =>
                        o.statut?.type === 'en-cours' && o.statut.reparateur === statut.reparateur,
                );
                if (autre) {
                    return envoyer(res, 409, {
                        message: `${statut.reparateur} a déjà un objet en cours (${autre.numero}).`,
                    });
                }
            }
            const modifie = { ...objet, statut };
            objets = objets.map((o) => (o.numero === objet.numero ? modifie : o));
            return envoyer(res, 200, modifie);
        }
    }

    return envoyer(res, 404, { message: `Route inconnue : ${req.method} ${chemin}` });
}

/** Greffon Vite : branche l'API sur le serveur de développement et sur celui de `vite preview`. */
export function apiReparations() {
    // Le greffon ne renvoie rien : une fonction renvoyée serait appelée par Vite après ses propres middlewares.
    const brancher = (serveur) => {
        serveur.middlewares.use((req, res, suivant) => {
            if (!req.url?.startsWith('/api')) return suivant();
            traiter(req, res).catch((erreur) => envoyer(res, 500, { message: String(erreur) }));
        });
    };
    return { name: 'api-reparations', configureServer: brancher, configurePreviewServer: brancher };
}
