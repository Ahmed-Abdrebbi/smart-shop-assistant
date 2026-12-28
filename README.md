# Smart Shop Assistant

Boutique mobile avec un assistant IA qui cherche des produits, vérifie le stock et consulte les commandes du client connecté. Projet de fin de formation.

## Fonctionnalités

- Authentification JWT (access + refresh token avec rotation, hachage bcrypt)
- Catalogue produits avec pagination, recherche et filtre par catégorie
- Agent IA (Claude, tool use) avec historique des conversations
- Application mobile : inscription, connexion, profil et liste des produits

## Stack

| Partie | Technologies |
|---|---|
| Mobile | Expo, React Native, Expo Router, Zustand, Axios, TypeScript |
| Backend | Node.js (ES modules), Express 5, Prisma, Zod |
| Base de données | PostgreSQL 17 (image pgvector) via Docker |
| IA | SDK Anthropic |
| Tests | Vitest, Supertest |

## Structure

```
backend/     API REST, agent IA, schéma et migrations Prisma, tests
mobile/      Application Expo
mcp-server/  Serveur MCP (dépendances installées, code à venir)
docs/        Notes et journal de prompts
```

## Installation

Prérequis : Node.js (version récente compatible avec Expo et Vitest), Docker, une clé API Anthropic.

```bash
git clone https://github.com/Ahmed-Abdrebbi/smart-shop-assistant.git
cd smart-shop-assistant
```

### 1. Base de données

```bash
cp .env.example .env      # renseigner POSTGRES_PASSWORD
docker compose up -d
```

PostgreSQL écoute sur `127.0.0.1:5433`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # voir le tableau ci-dessous
npx prisma migrate deploy
npx prisma generate
npm run dev
```

| Variable | Exemple |
|---|---|
| `PORT` | `3000` |
| `DATABASE_URL` | `postgresql://shop:MOT_DE_PASSE@localhost:5433/shop` |
| `JWT_ACCESS_SECRET` | longue chaîne aléatoire |
| `JWT_REFRESH_SECRET` | autre chaîne aléatoire |
| `ACCESS_TOKEN_TTL` | `15m` |
| `REFRESH_TOKEN_TTL` | `7d` |
| `ANTHROPIC_API_KEY` | votre clé |
| `LLM_MODEL` | `claude-haiku-5-5` |

Les autres variables de `.env.example` ne sont pas encore utilisées.

### 3. Données de test (optionnel)

Depuis `backend/`, créer la catégorie puis les 10 produits :

```bash
docker compose -f ../docker-compose.yml exec db psql -U shop -d shop -c \
  "INSERT INTO categories (id, name, slug) VALUES (gen_random_uuid(), 'Hoodies', 'hoodies');"
node --env-file=.env prisma/seed-products.js
```

Le script ne crée pas de variantes (tailles, stock) : l'agent n'en trouvera aucune tant qu'elles ne sont pas ajoutées.

### 4. Application mobile

```bash
cd ../mobile
npm install
cp .env.example .env
npx expo start
```

Dans `mobile/.env`, définir `EXPO_PUBLIC_API_URL` avec l'adresse du backend. Sur un téléphone physique, utiliser l'IP locale du PC (ex. `http://192.168.1.10:3000`), pas `localhost`.

## API

| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | non | État du serveur |
| POST | `/api/auth/register` | non | `email`, `password` (8 car. min.), `fullName` (optionnel) |
| POST | `/api/auth/login` | non | `email`, `password` |
| POST | `/api/auth/refresh` | non | `refreshToken` |
| POST | `/api/auth/logout` | oui | `refreshToken` |
| GET | `/api/auth/me` | oui | Utilisateur courant |
| GET | `/api/products` | non | Paramètres : `page`, `limit` (max 50), `category`, `q` |
| GET | `/api/products/:id` | non | Détail d'un produit |
| POST | `/api/agent/conversations/:id/messages` | oui | `content` ; utiliser `new` comme `:id` pour démarrer |

Les routes protégées attendent `Authorization: Bearer <accessToken>`.

## Agent IA

| Outil | Rôle |
|---|---|
| `search_products` | Recherche par nom et prix maximum |
| `check_stock` | Stock par produit et taille |
| `get_my_orders` | Dernières commandes du client |

Garde-fous : l'identifiant du client vient uniquement du JWT, messages limités à 1000 caractères, 15 requêtes par minute, 5 itérations d'outils au maximum.

## Tests

```bash
cd backend
npm test
```

La base de données doit être démarrée : les tests d'authentification y créent un utilisateur.

## À venir

- Écran de chat dans l'application mobile
- Serveur MCP

## Auteur

Ahmed Abdrebbi
