# Frontend SIGIS

Application React + TypeScript pour la gestion des admissions et de la scolarité.

## Stack

React 19, TypeScript 6, Vite 8, React Router 7, Axios, Tailwind CSS 4, Recharts 3, Lucide, Vitest.
Les données de développement sont servies par un middleware Vite (`mockApiPlugin`) qui respecte le contrat API.

## Démarrage

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Le serveur Vite tourne sur `http://localhost:5173`. Les mocks sont actifs par défaut
(`VITE_USE_MOCK_API=true`) : aucune API n'est nécessaire pour développer l'interface.

## Bascule sur le backend réel

```powershell
# backend/
python manage.py runserver
```

Dans `frontend/.env` :

```dotenv
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=/api/v1
```

Le proxy Vite (`/api` → `http://127.0.0.1:8000`) garde les requêtes sur la même origine :
les cookies de session Django et le jeton CSRF sont ainsi transmis correctement.

## Structure

```
src/
├── api.ts              client Axios + normalisation des erreurs du contrat
├── config.ts           variables d'environnement
├── types/api.ts        types partagés (enveloppe, erreurs, entités)
├── services/           appels API par domaine
├── mocks/              fixtures partagées entre le middleware Vite et les tests
├── context/            session et rôle courant
├── layouts/            coquille navigante (sidebar + en-tête)
├── components/         composants d'interface et graphiques
└── pages/              écrans routés
```

## Rôles

`ADMIN`, `PERSONNEL`, `ENSEIGNANT`, `ETUDIANT`. En mode mock, un sélecteur dans l'en-tête
permet de changer de rôle pour vérifier la navigation et les indicateurs affichés.

## Vérifications

```powershell
npm run lint
npm run test
npm run build
```
