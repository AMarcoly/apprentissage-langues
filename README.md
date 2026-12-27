# Lingua — apprendre à son rythme

Application web d’apprentissage de l’anglais, de l’italien et de l’espagnol avec 500 mots fréquents par langue, répétition espacée, leçons interactives et prononciation audio.

## Feuille de route des versions

- **v1.0.0 (web statique autonome)** : aucune installation ni compilation, 500 mots par langue en 10 thèmes, répétition espacée (SRS), 6 leçons interactives par langue, série quotidienne réelle, parcours dynamique et sauvegarde locale + export/import JSON.
- **v2.0.0 (PWA installable hors-ligne)** : manifest web, icônes dédiées et Service Worker pour installer l’application et réviser sans connexion internet.
- **v3 (à venir)** : comptes utilisateurs, synchronisation multi-appareils et suivi cloud.

## Lancer l’application en local

Depuis le dossier `apprentissage-langues`, lance :

```bash
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000> dans ton navigateur.

## Fonctionnalités (v1)

- **3 langues** : anglais, italien et espagnol, avec choix d’objectif (`Parler au quotidien`, `Voyager`, `Travailler dans cette langue`).
- **Catalogue de 500 mots fréquents par langue** (1 500 cartes au total) répartis en 10 thèmes pédagogiques de 50 mots, chacun accompagné d’un exemple en contexte et de sa traduction française.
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
└── data/
    ├── themes.js
    ├── vocab-en.js
    ├── vocab-it.js
    ├── vocab-es.js
    └── lessons.js
```
