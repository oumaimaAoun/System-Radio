# RadioLien

Assistant de parcours patient pour cabinet de radiologie : le patient prépare son
examen par messagerie, et le cabinet voit tout de suite les dossiers à vérifier.

![Côté patient](docs/patient.png)
![Côté cabinet](docs/cabinet.png)

## Architecture

```
radiolien/
├── backend/    API Node.js (Express + TypeScript) + MongoDB Atlas (Mongoose)
└── frontend/   Next.js 15 + React 19 + Tailwind CSS 4 + shadcn/ui
```

## 1. Base de données : MongoDB Atlas

1. Créer un compte sur https://www.mongodb.com/atlas et un cluster gratuit (M0).
2. *Database Access* : créer un utilisateur avec mot de passe.
3. *Network Access* : autoriser votre adresse IP.
4. *Connect → Drivers* : copier la chaîne `mongodb+srv://...`.

## 2. Backend

```bash
cd backend
cp .env.example .env      # puis coller la chaîne Atlas dans MONGODB_URI
npm install
npm run seed              # (optionnel) 3 dossiers de démonstration
npm run dev               # http://localhost:4000/api/health
```

## 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

## Tester dans le terminal

```bash
cd backend
npm test          # 24 tests : moteur + API avec MongoDB en mémoire
npm run chat      # conversation patient dans le terminal (backend démarré)
```

Appels directs à l'API avec `curl` (backend démarré) :

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/dossiers/stats
curl "http://localhost:4000/api/dossiers?status=bloquant"
curl -X POST http://localhost:4000/api/chat -H "Content-Type: application/json" -d '{}'
curl -X PATCH http://localhost:4000/api/dossiers/<ID> -H "Content-Type: application/json" -d '{"decision":"valide","note":"OK"}'
```

## API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/health` | État du serveur et de la base |
| POST | `/api/chat` | Conversation patient `{ sessionId?, message? }` |
| GET | `/api/dossiers?status=&decision=` | Liste triée par gravité |
| GET | `/api/dossiers/stats` | Dossiers en attente par statut |
| GET | `/api/dossiers/:id` | Détail d'un dossier |
| PATCH | `/api/dossiers/:id` | Décision du cabinet `{ decision, note }` |
| GET | `/api/exams` | Catalogue des examens |

## Organisation du backend

| Dossier | Rôle |
|---|---|
| `src/domain/` | Logique métier pure : examens, règles, conversation (testée sans base) |
| `src/models/` | Modèles Mongoose : `Dossier`, `Session` (expire après 24 h) |
| `src/routes/` | Routes Express |
| `src/services/` | Création des dossiers |
| `tests/` | `engine.test.ts` (moteur) et `api.test.ts` (API + MongoDB en mémoire) |

## Feuille de route

- [x] Étape 1 : moteur métier, simulation patient, tableau de bord
- [x] Étape 2 : backend / frontend séparés, MongoDB Atlas, relecture des dossiers
- [ ] Étape 3 : connexion sécurisée du cabinet (comptes radiologues / secrétaires)
- [ ] Étape 4 : édition des questions et consignes depuis l'interface
- [ ] Étape 5 : branchement sur WhatsApp Business
- [ ] Étape 6 : photo de l'ordonnance → reconnaissance automatique de l'examen
- [ ] Étape 7 : rappels, compte rendu par QR code, suivi des contrôles recommandés

## Avertissement

Prototype de démonstration. Les questions et consignes médicales sont génériques
et doivent être validées par les radiologues du cabinet. Le tableau de bord n'a
pas encore d'authentification : ne pas y saisir de données de patients réels.
