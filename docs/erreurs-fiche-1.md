# Fiche 1 - Migration vers TypeScript

## Erreurs du compilateur

### Éléments potentiellement null

- Ligne 19 - TS18047 : choixAtelier peut être null.
- Ligne 20 - TS18047 : zoneEtat peut être null.
- Ligne 24 - TS18047 : zoneEtat peut être null.
- Ligne 26 - TS18047 : zoneBilan peut être null.
- Ligne 29 - TS18047 : choixAtelier peut être null.

### Propriété inexistante

- Ligne 19 - TS2339 : la propriété value
  n'existe pas sur le type Element.

### Any implicite

- Ligne 23 - TS7006 : le paramètre o n'est pas typé.
- Ligne 25 - TS7053 : accès à une propriété
  avec une clé insuffisamment typée.

## Anomalies observées dans l'application

- Temps d'attente incorrect : 6038 min au lieu de 98 min.
- La carte V-02 ne possède aucun statut visible.
- Le bilan affiche « Kilos évités : NaN kg ».

Ces anomalies seront corrigées dans les prochaines fiches.

## Fiche 2 - Types de base et fonctions

### Erreurs révélées par TypeScript

- TS2322 : retour d'un texte au lieu d'un nombre.
- TS2362 : multiplication avec une chaîne de caractères.
- TS18048 : h et m potentiellement undefined.
- TS18048 : poidsKg potentiellement undefined.
- TS2366 : retour manquant dans libelleStatut.
- TS2345 : types incompatibles dans main.ts.

### Corrections apportées

- Conversion des heures avec map(Number).
- Vérification des heures invalides.
- Gestion des poids absents avec ?? 0.
- Arrondi du poids total au dixième.
- Ajout du statut a-revenir.
- Gestion des statuts inconnus.
- Protection contre la division par zéro.
