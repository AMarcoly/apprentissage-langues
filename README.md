# Lingua — apprendre à son rythme

Application web progressive (PWA) d’apprentissage de l’anglais, de l’italien et de l’espagnol avec 500 mots fréquents par langue, répétition espacée SM-2, 10 leçons interactives par langue, tuteur IA de conversation avec fiches bilans, lexique/carnet personnel, statistiques et synchronisation cloud Supabase.

## Historique des versions (Git tags)

- **`v0.1.0`** : prototype initial (10 cartes d’exemple, parcours statique).
- **`v1.0.0`** : application web statique complète (500 mots par langue, 6 leçons interactives, SRS, série).
- **`v2.0.0`** : PWA installable hors-ligne (manifest, icônes, Service Worker).
- **`v2.1.0`** : architecture modulaire ES, correctifs SRS (pas de promotion anticipée, limite de nouveaux mots/jour), SW réseau d’abord, tests unitaires `tests.html`.
- **`v2.2.0`** : notation SM-2 à 4 niveaux, 5 modes d’exercice (classique, inversé, saisie tolérante, QCM auto, dictée), anneau d’objectif quotidien, oral optionnel.
- **`v2.3.0`** : page **Statistiques** (calendrier 12 semaines, prévision 7 jours, badges) et page **Réglages**.
- **`v2.4.0`** : page **Lexique**, **Carnet personnel** intégré au SRS et 10 leçons par langue (30 au total).
- **`v2.5.0`** : mode sombre (automatique/manuel), animation des cartes et audit d’accessibilité.
- **`v2.6.0`** : **Tuteur IA de conversation** par thématique (10 scénarios EN/IT/ES, Gemini/Groq/Ollama gratuits + mode démo) et **fiches bilans** avec ajout en 1 clic au carnet SRS.
- **`v3.0.0`** *(version actuelle)* : **Comptes utilisateurs & synchronisation multi-appareils Supabase** avec **fusion intelligente hors-ligne** (union des mots, leçons, carnet, fiches IA et meilleure progression SRS).

## Lancer en local

```bash
python3 -m http.server 8000
```

- Application : <http://localhost:8000>
- Tests unitaires : <http://localhost:8000/tests.html>

## Configurer la synchronisation cloud (Supabase gratuit — 1 minute)

1. Crée un projet gratuit sur [supabase.com](https://supabase.com).
2. Ouvre **SQL Editor → New query**, colle le contenu de [`supabase/schema.sql`](supabase/schema.sql) et clique sur **Run** (crée la table `user_progress` protégée par Row Level Security).
3. Dans **Project Settings → API**, copie ton **Project URL** et ta **anon public key**, puis colle-les dans **Lingua → ⚙ Réglages → Compte & Synchronisation Cloud**.
4. Crée ton compte (ou connecte-toi) : ta progression locale est fusionnée automatiquement avec le cloud et synchronisée sur tous tes appareils, y compris après un usage hors-ligne.
