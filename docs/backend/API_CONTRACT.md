# Contrat API backend

Le contrat fait foi : [API_CONTRACT.md](../api/API_CONTRACT.md). Les endpoints doivent conserver les chemins, formats JSON, erreurs et permissions décrits.

## Endpoints Admissions

Les endpoints suivants sont maintenant disponibles sous `/api/v1/admissions/` :

- `GET /api/v1/admissions/` - Liste des admissions avec filtrage par année académique et statut, pagination
- `POST /api/v1/admissions/` - Création d'une admission (candidat uniquement)
- `GET /api/v1/admissions/{id}/` - Détails d'une admission
- `PATCH /api/v1/admissions/{id}/status/` - Mise à jour du statut (personnel/admin uniquement)

### Filtres supportés :
- `academic_year` - Filtrer par année académique
- `status` - Filtrer par statut (DRAFT, SUBMITTED, ACCEPTED, REJECTED)

### Recherche et tri :
- La recherche et l'ordre peuvent être ajoutés selon les besoins

### Pagination :
- Utilise `PageNumberPagination` avec `meta.pagination` contenant `count`, `page`, `page_size`, `next` et `previous`

### Règles de statut :
- `DRAFT` -> `SUBMITTED` (candidat peut soumettre)
- `SUBMITTED` -> `ACCEPTED` (administrateur/peuvent accepter)
- `SUBMITTED` -> `REJECTED` (administrateur/peuvent rejeter)
- Interdiction de passage direct `DRAFT` -> `ACCEPTED` ou `REJECTED`
- Interdiction de retour depuis `ACCEPTED` ou `REJECTED` vers un autre statut
- `submitted_at` est automatiquement renseigné lors de la soumission