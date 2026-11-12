# EMIT · Plateforme de gestion de CV et de recommandation de candidats assistée par IA

Les étudiants **autorisés** de l'EMIT créent ou importent leur CV. L'administration publie une offre (stage, emploi, projet) ; l'IA compare tous les CV publiés, calcule un **score explicable sur six critères**, classe les candidats et justifie sa recommandation. **La décision finale reste celle de l'administrateur.**

| Couche | Technologie |
|---|---|
| Backend / API REST | **FastAPI** (Python 3.12), SQLAlchemy 2, Alembic, Pydantic v2, Gunicorn |
| Base de données | **PostgreSQL 16** (SQLite acceptée en développement/tests) |
| Authentification | **JWT** (access 15 min en mémoire + refresh 7 j en cookie httpOnly), **Argon2**, rôles `admin` / `etudiant` |
| IA | scores à six critères (`ai/scoring.py`), TF-IDF local (scikit-learn), embeddings multilingues optionnels |
| Traitements longs | file de tâches PostgreSQL + workers (`python -m app.worker`) |
| Frontend | **React 18 + Vite + Tailwind CSS**, interface en français |
| Déploiement | Docker Compose, Caddy (HTTPS automatique), nginx |

## Documentation
| Document | Contenu |
|---|---|
| [`docs/SCORING.md`](docs/SCORING.md) | formule, six critères, informations inconnues, exigences obligatoires, traçabilité, calibrage |
| [`docs/IMPORT_ETUDIANTS.md`](docs/IMPORT_ETUDIANTS.md) | import Excel de la liste officielle, parcours d'inscription, sécurité |
| [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md) | production, HTTPS, surveillance, sauvegardes, reprise, coûts indicatifs |
| [`docs/CHARGE.md`](docs/CHARGE.md) | test de charge 4 000 CV : résultats réels et limites |
| [`docs/COMPTE_RENDU.md`](docs/COMPTE_RENDU.md) | ce qui est fait / testé / à tester / à configurer |
| [`database/tables.sql`](database/tables.sql) | schéma PostgreSQL complet (généré depuis les modèles) |
| `docs/etudiants_test_100.xlsx` | **100 étudiants FICTIFS** de test (à remplacer par la liste officielle) |

## Démarrage en développement

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate          # Windows : .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env                                        # DATABASE_URL : PostgreSQL, ou sqlite:///./dev.db pour essayer sans installer PostgreSQL
alembic upgrade head                                        # crée les tables (avec SQLite, elles sont créées au démarrage)
python -m scripts.create_admin --email admin@emit.mg --nom "Admin EMIT"
python -m scripts.import_etudiants ../docs/etudiants_test_100.xlsx --admin-email admin@emit.mg --confirmer   # liste de TEST
uvicorn app.main:app --reload                               # API http://localhost:8000/docs ; les e-mails de confirmation s'affichent dans ce terminal
# (facultatif) python -m scripts.seed_demo                  # 12 étudiants + 3 offres de démonstration : admin@emit.mg / Admin12345

# Frontend (autre terminal)
cd frontend && npm install && npm run dev                   # http://localhost:5173
```
Mode `TACHES_MODE=inline` (défaut en développement) : le serveur traite lui-même la file. Pour reproduire la production : `TACHES_MODE=worker` et, dans un autre terminal, `python -m app.worker`.

### Tester l'inscription avec la liste de test
1. Importer `docs/etudiants_test_100.xlsx` (ci-dessus). 2. Page *Inscription* : Nom `TEST007`, Prénom `Etudiant007`, e-mail `etudiant007@example.org`, matricule `TEST-EMIT-0007`. 3. Copier le lien affiché dans le terminal du backend. 4. Saisir le mot de passe : le compte est créé.

## Production
```bash
cp .env.example .env     # renseigner les secrets, le domaine, le SMTP (voir docs/DEPLOIEMENT.md)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Tests
```bash
cd backend && python -m pytest -q                                       # SQLite temporaire
TEST_DATABASE_URL=postgresql+psycopg://emit:pw@localhost/emit_test python -m pytest -q   # sur PostgreSQL
cd frontend && npm test
python -m scripts.charge_test --cvs 4000                                # test de charge (voir docs/CHARGE.md)
```

## Base de données
17 tables = les 17 classes du diagramme de classes (mêmes noms de tables et de colonnes, en minuscules ; seules s'ajoutent les clés primaires/étrangères) + l'association `viser` + des **tables complémentaires** séparées pour ce que le diagramme ne couvre pas. Un test (`tests/test_schema_conforme.py`) vérifie la conformité table par table. Régénérer le SQL : `python -m scripts.export_sql`.

## Sécurité (résumé)
Liste d'étudiants autorisés vérifiée **côté serveur** · e-mail vérifié avant création du compte · Argon2 · JWT court + refresh httpOnly · RBAC sur chaque route · messages d'erreur non révélateurs · limitation de débit stockée en base · verrouillage temporaire après échecs · contrôle de propriété des CV · fichiers : type réel, taille, contenu actif, macros, bombes de décompression · en-têtes de sécurité, CSP, HSTS · secrets hors du code.
