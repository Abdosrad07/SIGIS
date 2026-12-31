# Contrat API central SIGIS

Ce document synchronise les equipes frontend et backend. Toute modification doit faire l'objet d'une revue avant modification du code.

## Configuration

- Base locale : http://127.0.0.1:8000/api/v1
- Version : 1
- Format : JSON avec Content-Type: application/json
- Authentification : session Django (cookie) + CSRF selon configuration
- CORS : origines configurees par CORS_ALLOWED_ORIGINS

## Format des succes

`json
{
  "success": true,
  "data": {},
  "meta": {}
}
`

## Format des erreurs

`json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les donnees envoyees sont invalides.",
    "fields": { "email": ["Ce champ est requis."] }
  },
  "meta": {}
}
`

## Codes HTTP

- 200 succes
- 201 creation
- 400 validation
- 401 authentification requise
- 403 autorisation insuffisante
- 404 ressource absente
- 409 conflit
- 500 erreur serveur

## Pagination

Les listes utilisent page et page_size. La reponse contient meta.pagination avec count, page, page_size, 	otal_pages, 
ext et previous.

## Endpoints

| Domaine | Methode | URL | Etat | Permission |
|---|---|---|---|---|
| Sante | GET | /health/ | IMPLEMENTE | Public |
| Authentification | POST | /auth/login/ | IMPLEMENTE (existant) | Public |
| Authentification | POST | /auth/logout/ | IMPLEMENTE (existant) | Authentifie |
| Utilisateurs | GET | /users/me/ | IMPLEMENTE (existant) | Authentifie |
| Admissions | GET/POST | /admissions/ | EXISTANT (A) | Selon regles admissions |
| Admissions | GET/PATCH | /admissions/{id}/ | EXISTANT (A) | Proprietaire/staff |
| Admissions | PATCH | /admissions/{id}/status/ | EXISTANT (A) | Staff/admin |
| Documents | GET/POST | /documents/ | IMPLEMENTE (B) | Authentifie; etudiant = son dossier, staff = tous |
| Documents | GET | /documents/{id}/ | IMPLEMENTE (B) | Proprietaire ou staff |
| Documents | GET | /documents/{id}/download/ | IMPLEMENTE (B) | Proprietaire ou staff |
| UE | GET/POST | /teaching-units/ | IMPLEMENTE (B) | Lecture authentifie; ecriture staff/admin |
| UE | GET/PATCH | /teaching-units/{id}/ | IMPLEMENTE (B) | Lecture authentifie; ecriture staff/admin |
| Inscriptions | GET/POST | /enrollments/ | IMPLEMENTE (B) | Etudiant = ses inscriptions; staff = tous |
| Inscriptions | GET | /enrollments/{id}/ | IMPLEMENTE (B) | Proprietaire ou staff |
| Notes | GET/POST | /grades/ | IMPLEMENTE (B) | Lecture selon role; creation enseignant/admin |
| Notes | GET/PATCH | /grades/{id}/ | IMPLEMENTE (B) | Lecture selon role; modification enseignant/admin |
| Releves | GET | /transcripts/ | IMPLEMENTE (B) | Etudiant proprietaire ou staff |

## Notes B (documents / parcours)

- Upload document (multipart/form-data) champs: student, 	itle, ile.
- Validations document: titre requis (<=150), taille max 5 Mo, extensions autorisees .pdf,.jpg,.jpeg,.png, MIME autorise.
- Relevé: GET /api/v1/transcripts/?student=<id>&academic_year=<id> retourne summary (moyenne ponderee par credits, credits valides si note >= 10) et items.
- Les erreurs de doublon (UE code, inscription unique, note unique) retournent 400 (validation) ou 409 selon le cas.
