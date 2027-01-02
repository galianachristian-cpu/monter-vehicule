# Montée en véhicule — CS Cruzy / Quarante

**Adresse de l’application :** https://galianachristian-cpu.github.io/monter-vehicule/

Application de contrôle des engins à la prise de garde (« la montée en véhicule »).
Chaque pompier se connecte avec son nom, choisit l'engin, scanne le compteur et signale les soucis.

- **Compteur** : lecture automatique des chiffres par l'appareil photo (corrigeable à la main), photo jointe.
- **Niveaux** : gasoil, eau, AdBlue, additif (jauge 1 à 6, « plein fait »).
- **Essais** : transmissions, gyro / 2 tons, pneus, pompe, ARI, oxygène, DSA… selon le type d'engin.
- **Armement** : inventaire facultatif selon les FAT SDIS 34 2026 (VSAV, FPT, VSRTU, CCF, CCFU, CCGC, FMOGP).
- **Défauts** : gravité mineur / majeur / indisponible, photos, suivi jusqu'à « réglé ».
- **Hors ligne** : les montées restent sur le téléphone et partent dès que le réseau revient.
  Les photos en attente sont dans IndexedDB (`mv-photos`) ; le stockage simple n'en garde que le repère.
- **Montée rapide** : compteur et niveaux seulement ; les essais sont enregistrés « non vérifiés ».
- **QR codes des pochettes** : chaque engin a son lien direct (`…/#engin=vsav-215`). Les étiquettes à imprimer (6 × 9 cm, avec le personnage du centre) sont générées par l'appli. Les anciens QR codes (formulaires Google) restent reconnus par le scanner de l'appli une fois associés à leur engin.
- **VSAV** : suivi du protocole hygiène n°2 (désinfection complète hebdomadaire).
- **Bibliothèque** : le mur de QR codes du centre (Doctrine SDIS 34, FOD / NOD, GDO, GTO) dans un onglet, avec recherche, favoris et documents utiles sur la fiche de chaque engin. Un PDF joint par le responsable (`bibliotheque/<id>.pdf`) est gardé hors ligne pour les favoris.
- **Tournée des calendriers** : secteurs par commune, rues et équipe de chaque secteur (modifiables par le responsable), sorties en plusieurs fois avec la somme, maisons où repasser. Partagé entre les téléphones, utilisable sans réseau. Tout reste dans le dépôt privé.
- **Responsable** (code) : engins, heure de relève, QR code d'activation des téléphones, étiquettes, export CSV.

## Stockage

Les données sont des fichiers dans un **dépôt GitHub privé** dédié (aucun autre service) :

```
config.json                                   réglages du centre (engins, relève, code)
controles/AAAA/MM/<date>_<engin>_<statut>_<compteur>_<pompier>.json
anomalies/ouvertes/<engin>_<date>_<n>_<gravité>.json
anomalies/resolues/…
photos/AAAA/MM/….jpg
hygiene/<engin>_<date>.json                   protocole hygiène n°2 (VSAV)
pleins/<engin>_<date>_<niveau>.json           plein fait hors montée (éteint l'alerte « niveau bas »)
calendriers/AAAA.json                         tournée des calendriers (année du calendrier)
assets/personnage-….jpg                       image des étiquettes
```

## Mise en service (une seule fois)

1. Créer le dépôt **privé** `monter-vehicule-data` (cocher « Add a README »).
2. Créer un jeton : GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate
   - Repository access : *Only select repositories* → `monter-vehicule-data`
   - Permissions : **Contents → Read and write** (rien d'autre)
   - Expiration : 1 an (à renouveler)
3. Ouvrir l'appli → « Configuration manuelle » → coller le jeton → *Relier ce téléphone*.
4. Réglages → Espace responsable → choisir un code → **Activer un téléphone** : afficher le QR code aux pompiers.

Si le lien d'activation circule hors du centre : révoquer le jeton sur GitHub, en créer un nouveau, réactiver les téléphones.

## Planning véhicules (espace responsable)

Réglages › Espace responsable › Planning véhicules. VTPL / VTP, un fichier par mois dans le dépôt de données (`planning/AAAA-MM.json`). Les jours, week-ends et fériés sont calculés : ça fonctionne pour n'importe quelle année.
Vue du mois (avec sélecteur mois / année), « À venir », vue annuelle, réservation sur plusieurs jours avec répétition et alerte de conflit, copie du même mois de l'an dernier, impression d'une période (saison novembre → octobre) et export CSV.

**Numéro de version** : en bas de Réglages. À garder identique à `CACHE` dans `sw.js` (variable `APP_BUILD` dans `index.html`). Le bouton « Mettre à jour l'application » vide la copie gardée sur le téléphone et recharge.

## Alerte e-mail « engin indisponible »

Réglages › Espace responsable › Centre et garde : renseigner l'adresse, puis « Envoyer un e-mail de test ». Un e-mail part dès qu'un défaut de gravité « indisponible » arrive dans le dépôt de données (un seul par défaut ; un téléphone hors ligne l'envoie au retour du réseau). Envoi par EmailJS, avec le même compte et le même modèle que le Carnet JSP (clés publiques). Rien n'est envoyé en mode démo.

## Sécurité (limites à connaître)

- **Code responsable** : 6 caractères minimum, enregistré sous forme d'empreinte salée (PBKDF2). Les anciens codes restent valables et sont migrés à la première connexion. Après 5 erreurs, l'espace responsable se verrouille de plus en plus longtemps (jusqu'à 30 min). Cette protection est **locale au téléphone** : elle bloque l'accès à l'écran, pas à GitHub.
- **Jeton** : il est partagé par tous les téléphones et donne accès au dépôt de données. L'appli prévient le responsable quand il a plus de 300 jours (le comptage d'un jeton déjà en place démarre à la première ouverture de cette version). Renouveler le jeton : voir « Mise en service ».
- Une vraie séparation des droits (téléphone = « ajouter une montée » seulement) demanderait un petit serveur intermédiaire qui garde le jeton.

Fichiers : `index.html` (l'appli), `fat.js` (fiches armement type), `bibliotheque.js` (bibliothèque numérique), `calendriers.js` (tournée des calendriers), `sw.js` (hors ligne), `manifest.webmanifest` + icônes (installation sur l'écran d'accueil).

## Tests automatiques (`tests/`)

À lancer avant chaque fusion dans `main` : `NODE_PATH=/opt/node22/lib/node_modules node tests/monter.cjs` (un mot en plus ne lance que les essais dont le titre le contient). GitHub les relance sur chaque pull request : ne pas fusionner s'ils échouent.

- `monter.cjs` : les essais (téléphone neuf et **déjà servi**, montées, défauts, sans réseau, responsable, calendriers). `faux-github.cjs` : faux dépôt de données et personnes inventées ; le navigateur de test ne peut joindre que cet ordinateur. **Jamais de vraie donnée dedans.**
- Nouvelle fonction ou bug corrigé : ajouter un essai.
- `bugConnu` sur un essai : bug trouvé, pas encore corrigé. La marque est à retirer avec la correction (le test échoue tant qu'elle reste).
- Tester une autre version : `MV_RACINE=<dossier> node tests/monter.cjs`.
