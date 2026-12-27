# Lingua — apprendre à son rythme

Application web progressive (PWA) d’apprentissage de l’anglais, de l’italien et de l’espagnol avec 500 mots fréquents par langue, répétition espacée SM-2, 10 leçons interactives par langue, lexique et carnet personnel, statistiques et fonctionnement hors-ligne.

## Historique des versions (Git tags)

- **`v0.1.0`** : prototype initial (10 cartes d’exemple, parcours statique).
- **`v1.0.0`** : application web statique complète (500 mots par langue, 6 leçons interactives, SRS Leitner, série).
- **`v2.0.0`** : PWA installable hors-ligne (manifest, icônes, Service Worker).
- **`v2.1.0`** *(Lot A)* : découpage en modules ES (`js/core`, `js/services`, `js/ui`, `js/views`), correctifs SRS (pas de promotion anticipée + limite de nouveaux mots/jour), Service Worker réseau d’abord avec bandeau de mise à jour, suite de tests unitaires `tests.html`.
- **`v2.2.0`** *(Lot B)* : notation SM-2 à 4 niveaux (`À revoir` / `Difficile` / `Bien` / `Facile`), 5 modes d’exercice (classique, sens inversé, saisie tolérante, QCM automatique, dictée audio), anneau d’objectif quotidien et entraînement oral optionnel.
- **`v2.3.0`** *(Lot C)* : page **Statistiques** (calendrier 12 semaines, prévision 7 jours, taux de réussite, progression par thème, 8 jalons/badges) et page **Réglages** (prénom, voix & vitesse, objectifs, réinitialisation par langue).
- **`v2.4.0`** *(Lot D)* : page **Lexique** (recherche, filtres par thème/statut, favoris, cartes difficiles, remise à zéro), **Carnet personnel** intégré au SRS et 4 leçons supplémentaires par langue (**30 leçons** au total).
- **`v2.5.0`** *(Lot E)* : mode sombre (automatique ou manuel), animation de retournement des flashcards et audit d’accessibilité (tailles minimales, contrastes, lien d’évitement).
- **`v2.6.0`** *(version actuelle)* : **Tuteur IA de conversation** par thématique (10 scénarios en EN / IT / ES), compatible avec des IA gratuites (**Google Gemini**, **Groq**, **Ollama local**) + mode démo sans clé, audio/traduction/indices, et **fiche bilan** de fin de thématique (points maîtrisés, révisions à faire, vocabulaire ajoutable en 1 clic au carnet SRS).
- **`v3`** *(prochaine étape)* : comptes utilisateurs, backend et synchronisation multi-appareils (le module `js/services/storage.js` est déjà prêt comme point d’entrée).

## Lancer et tester en local

Depuis le dossier `apprentissage-langues`, lance :

```bash
python3 -m http.server 8000
```

- Application : <http://localhost:8000>
- Suite de tests unitaires : <http://localhost:8000/tests.html>

## Structure du projet

```text
apprentissage-langues/
├── index.html
├── tests.html
├── styles.css
├── manifest.webmanifest
├── sw.js
├── icons/
├── data/
│   ├── themes.js
│   ├── vocab-en.js
│   ├── vocab-it.js
│   ├── vocab-es.js
│   ├── lessons.js
│   └── lessons-extra.js
└── js/
    ├── main.js
    ├── data.js
    ├── router.js
    ├── tests.js
    ├── core/        # dates.js, srs.js, match.js, progress.js
    ├── services/    # storage.js, speech.js, pwa.js
    ├── ui/          # dom.js, theme.js
    └── views/       # dashboard, path, cards, lessons, lexicon, stats, settings
```
