# Lingua — apprendre à son rythme

Application web progressive (PWA) d’apprentissage de l’anglais, de l’italien et de l’espagnol avec 500 mots fréquents par langue, répétition espacée, leçons interactives, prononciation audio et fonctionnement hors-ligne.

## Versions (Git tags)

- **`v0.1.0`** : prototype initial (10 cartes d’exemple par langue, parcours statique, sauvegarde locale).
- **`v1.0.0`** : application web statique complète — 500 mots fréquents par langue (10 thèmes), répétition espacée (SRS), 6 leçons interactives par langue, vraie série quotidienne, parcours & tableau de bord dynamiques.
- **`v2.0.0`** *(version actuelle)* : PWA installable avec manifest web, icônes dédiées, raccourcis d’accès rapide, bandeau hors-ligne et Service Worker mettant en cache tout le contenu pour réviser sans connexion.
- **`v3`** *(prochaine étape)* : comptes utilisateurs, backend et synchronisation multi-appareils.

## Lancer et installer l’application

Depuis le dossier `apprentissage-langues`, lance un serveur local :

```bash
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000> dans ton navigateur :
- **Installation (desktop / Android)** : clique sur le bouton **« Installer »** en haut à droite (ou via l’icône d’installation de la barre d’adresse).
- **Installation (iOS Safari)** : bouton Partager → *Sur l’écran d’accueil*.
- **Mode hors-ligne** : une fois chargée une première fois, toute l’application (1 500 flashcards, 18 leçons et ta sauvegarde locale) reste utilisable sans connexion internet.

## Fonctionnalités

- **3 langues** : anglais, italien et espagnol, avec choix d’objectif (`Parler au quotidien`, `Voyager`, `Travailler dans cette langue`).
- **Catalogue de 500 mots fréquents par langue** (1 500 cartes au total) répartis en 10 thèmes pédagogiques de 50 mots, avec phrase d’exemple et traduction française.
- **Répétition espacée (SRS)** : boîtes Leitner (1, 3, 7, 14, 30 jours), sessions courtes configurables (10, 15 ou 20 cartes), filtre par thème et raccourcis clavier (`Espace`, `1`, `2`, `A`, `S`, `E`).
- **6 leçons interactives par langue** (18 leçons) : découverte des sons, présentations, construction de phrases par assemblage de mots, dialogues audio avec traduction à la demande, situations de voyage et expression d’opinions.
- **Audio enrichi** : prononciation du mot, lecture lente et lecture de la phrase d’exemple via la synthèse vocale du navigateur.
- **Tableau de bord et parcours dynamiques** : vraie série quotidienne (streak), niveau évolutif, étapes du parcours validées automatiquement et recommandation adaptative « Ta prochaine étape ».
- **Sauvegarde locale et portabilité** : enregistrement automatique dans `localStorage` + export/import JSON rétrocompatible avec les sauvegardes v1 (`lingua-sauvegarde.json`).

## Structure du projet

```text
apprentissage-langues/
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── sw.js
├── icons/
│   ├── icon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon-maskable-512.png
└── data/
    ├── themes.js
    ├── vocab-en.js
    ├── vocab-it.js
    ├── vocab-es.js
    └── lessons.js
```
