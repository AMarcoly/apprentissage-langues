# Lingua — prototype d’apprentissage des langues

Prototype web autonome pour explorer l’apprentissage de l’anglais, de l’italien et de l’espagnol avec des flashcards, un parcours adaptatif et une prononciation audio.

## Lancer le prototype

Aucune installation ni compilation n’est nécessaire. Pour que la sauvegarde soit stable, lance la page via la même adresse locale à chaque fois plutôt qu’en ouvrant le fichier directement :

Depuis le dossier `apprentissage-langues`, lance :

```bash
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000> dans le même navigateur et le même profil.

## Fonctionnalités présentes

- Choix entre anglais, italien et espagnol.
- Choix d’un objectif d’apprentissage.
- Parcours inspiré du schéma, avec trois auto-évaluations et des recommandations selon les réponses.
- Tableau de bord avec compte de mots appris et de leçons terminées.
- Série de dix flashcards par langue, avec exemples.
- Réponses « À revoir » et « Je savais ! ».
- Prononciation via la synthèse vocale du navigateur, si elle est disponible.
- Sauvegarde automatique dans le stockage local du navigateur : langue, objectif, réponses aux points d’étape, mots appris et position dans la série.
- Export et restauration d’une copie JSON de la progression.
- Interface responsive pour ordinateur et mobile.

## État du contenu

Les 10 flashcards par langue sont encore des exemples. Le catalogue des 500 mots par langue et les leçons complètes ne sont pas encore intégrés. Le parcours affiche clairement cette limite. La source de fréquence envisagée est [FrequencyWords](https://github.com/hermitdave/FrequencyWords), basée sur OpenSubtitles 2018 ; les listes devront être filtrées pour un usage pédagogique et redistribuées avec l’attribution et la licence CC BY-SA 4.0 indiquées par le projet.

Le contenu audio dépend de la synthèse vocale installée dans le navigateur. La sauvegarde reste propre à ce navigateur et à cet appareil ; l’export JSON permet de conserver une copie, mais il n’y a pas encore de compte ni de synchronisation automatique entre appareils.
