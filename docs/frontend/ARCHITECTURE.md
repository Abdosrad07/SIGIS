# Architecture frontend

React Router 7 gère la navigation avec un routeur unique, un composant `RequireAuth` et une
coquille `AppLayout` commune. Les rôles `ADMIN`, `PERSONNEL`, `ENSEIGNANT` et `ETUDIANT`
filent le menu et les indicateurs affichés.

Axios est centralisé dans `api.ts` : instance avec cookies de session, jeton CSRF,
enveloppe `{ success, data, meta }` et erreurs normalisées dans `ApiError`.
Les services (`services/`) exposent les appels par domaine sans dupliquer les règles métier.

Le développement utilise un middleware Vite (`mockApiPlugin`) qui répond aux routes `/api/v1/*`
depuis les fixtures du contrat. Il est activé par `VITE_USE_MOCK_API=true`. En mode réel,
le proxy Vite redirige `/api` vers Django, ce qui garde les requêtes sur la même origine
et permet la transmission des cookies de session et du jeton CSRF.

Les graphiques (Recharts) et les composants lourds sont chargés à la demande pour limiter
le bundle initial. Les erreurs API sont normalisées, les formulaires sont contrôlés et
validés côté serveur.
