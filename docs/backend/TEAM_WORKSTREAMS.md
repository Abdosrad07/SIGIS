## Découpage des fichiers

| Zone | Développeur principal | Accès secondaire |
|------|----------------------|-----------------|
| `apps/accounts/**` | A | Revue B |
| `apps/admissions/**` | A | Revue B |
| `apps/documents/**` | B | Revue A |
| `apps/academics/**` | B | Revue A |
| `apps/core/permissions.py` | A puis B | Copropriété |
| `apps/core/exceptions.py` | A puis B | Copropriété |
| `apps/core/pagination.py` | A puis B | Copropriété |
| `apps/core/views.py` | A pour santé | B pour utilitaires |
| `config/settings.py` | Rotation par ticket | Revue obligatoire |
| `config/urls.py` | Rotation par ticket | Revue obligatoire |
| `apps/*/migrations/**` | Propriétaire du domaine | Revue obligatoire |
| `docs/api/API_CONTRACT.md` | Toutes modifications | Deuxième validation |
