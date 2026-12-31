# Intégration API frontend

Le contrat central est [API_CONTRACT.md](../api/API_CONTRACT.md).

- Base : `VITE_API_BASE_URL` (défaut `/api/v1`)
- Mode mock : `VITE_USE_MOCK_API=true` — middleware Vite servant les fixtures
- Mode réel : `VITE_USE_MOCK_API=false` — proxy Vite vers `http://127.0.0.1:8000`
- Le frontend ne doit pas dupliquer les règles du backend.
- Les services consomment les mêmes noms de données que le contrat.

Le mode mock couvre actuellement `users/me/`, `auth/login/`, `auth/logout/`, `dashboard/`,
`admissions/` et `students/`. Les autres endpoints renvoient une erreur `NOT_FOUND` conforme
au format d'erreur central.

L'authentification retenue est celle de la session Django : `withCredentials: true` et
en-tête `X-CSRFToken` lu depuis le cookie `csrftoken`. Le proxy Vite évite le problème
de cookies cross-site entre `localhost:5173` et `127.0.0.1:8000`.
