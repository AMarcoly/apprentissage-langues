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
- **`v3.0.0`** : **Comptes utilisateurs & synchronisation multi-appareils Supabase** avec **fusion intelligente hors-ligne**.
- **`v3.1.1`** : connexion **Google OAuth PKCE** + durcissement sécurité (CSP stricte, Service Worker sans cache API, moindres privilèges Postgres).
- **`v3.2.1`** : **niveaux de difficulté sélectionnables** (`Auto`, `A1`, `A2`, `B1`, `B2` impactant le vocabulaire, la rigueur de saisie, la vitesse audio, les leçons et le tuteur IA) + **refonte responsive** PC, tablette, iPhone (`viewport-fit=cover`, safe-area, barre mobile 5 onglets + tiroir *Plus*) et Android.
- **`v3.3.0`** : **Atelier pratique** (conjugaison interactive EN/IT/ES, phrases à trous & remise en ordre, mini-jeu d’association rapide chronométré) + **Oral & IA avancés** (mode **conversation vocale mains-libres** dans le Tuteur IA, **feedback de prononciation détaillé** avec score % mot-à-mot, et **mode Écoute passive / Podcast** dans les flashcards).
- **`v3.4.0`** *(version actuelle)* : **Pack Expressions idiomatiques & phrasal verbs B1/B2** (+50 expressions par langue EN/IT/ES, soit 550 cartes/langue), **import/export CSV & Anki (.txt)**, **révision ciblée Favoris ★ & Difficiles ⚑**, **Défi quotidien 3 minutes** dans l’Atelier pratique et **CI GitHub Actions** (`node scripts/run-tests.mjs`).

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

### Activer « Se connecter avec Google » (OAuth PKCE)

1. Dans [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crée un **OAuth 2.0 Client ID (Application Web)** et ajoute cette URI de redirection autorisée :
   `https://dtrgovjtputfmpiulfju.supabase.co/auth/v1/callback`
2. Dans **Supabase Dashboard (`lingua`) → Authentication → Providers → Google**, active **Google** et colle le **Client ID** et le **Client Secret**.
3. Dans **Authentication → URL Configuration → Redirect URLs**, ajoute `http://localhost:8000/**` (et ton domaine de production quand tu hébergeras l’app).
