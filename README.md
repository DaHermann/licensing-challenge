# Challenge Licensing Cloud

Système de licensing cloud avec contrôle de quota (`maxApps` et `maxExecutionsPer24h`) et fenêtre glissante de 24 heures.

---

## Démarrage rapide

```bash
# 1. Installer les dépendances (IMPORTANT : utilise Prisma 5.22.0)
npm install

# 2. Générer le client Prisma
./node_modules/.bin/prisma generate

# 3. Compiler
npm run build

# 4. Démarrer PostgreSQL + Redis
docker compose up -d postgres redis

# 5. Exécuter les migrations + seed
./node_modules/.bin/prisma migrate dev --name init
./node_modules/.bin/prisma db seed

# 6. Démarrer l'API
node dist/main.js
```

L'API s'exécute sur `http://localhost:3000/api`

---

## Important : Version de Prisma

Ce projet utilise **Prisma 5.22.0** (la dernière version qui supporte `datasource url` dans le schéma).

**N'utilisez jamais `npx prisma`** — cela télécharge la dernière version qui casse la compatibilité. Utilisez toujours :

```bash
./node_modules/.bin/prisma generate
./node_modules/.bin/prisma migrate dev
./node_modules/.bin/prisma db seed
```

---

## Architecture

| Composant | Technologie | Pourquoi |
|-----------|-------------|----------|
| API | NestJS 10 | Modulaire, Guards, DI |
| Base de données | PostgreSQL 16 | ACID, transactions sérialisables |
| Cache | Redis 7 | Opérations atomiques, Sorted Sets |
| ORM | Prisma 5.22.0 | Type-safe, migrations |
| Auth | JWT (passport-jwt) | Signé côté serveur |

---

## Endpoints

### Créer une licence
```http
POST /api/licenses
Content-Type: application/json

{
  "tenantId": "acme",
  "maxApps": 2,
  "maxExecutionsPer24h": 100,
  "validFrom": "2025-11-01T00:00:00Z",
  "validTo": "2025-12-01T00:00:00Z",
  "status": "ACTIVE"
}
```
La réponse inclut le `token` — conservez-le pour les requêtes suivantes.

### Enregistrer une application
```http
POST /api/apps/register
Authorization: Bearer <TOKEN>
Content-Type: application/json

{ "name": "MyApp" }
```

### Démarrer un job
```http
POST /api/jobs/start
Authorization: Bearer <TOKEN>
Content-Type: application/json

{ "jobId": "<JOB_UUID>" }
```

### Terminer un job
```http
POST /api/jobs/finish
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "jobId": "<JOB_UUID>",
  "status": "COMPLETED"
}
```

---

## Scénario de test

```bash
# 1. Créer une licence
curl -X POST http://localhost:3000/api/licenses \
  -H "Content-Type: application/json" \
  -d '{"tenantId":"acme","maxApps":2,"maxExecutionsPer24h":100,"validFrom":"2025-11-01T00:00:00Z","validTo":"2025-12-01T00:00:00Z","status":"ACTIVE"}'

# 2. Enregistrer 2 apps (les deux acceptées)
curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 1"}'

curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 2"}'

# 3. 3ème app → REJETÉE (403)
curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 3"}'

# 4. Exécuter 100 jobs (acceptés), le 101ème → REJETÉ (403)
```

---

## Choix techniques

### Atomicité pour `maxApps`
`SELECT FOR UPDATE` de PostgreSQL avec niveau d'isolation `Serializable`. La transaction verrouille la ligne du tenant, empêchant les lectures concurrentes jusqu'au commit.

### Fenêtre glissante pour `maxExecutionsPer24h`
Redis Sorted Set (ZSET) avec pipeline atomique :
1. `ZREMRANGEBYSCORE` — supprime les exécutions de plus de 24h
2. `ZCARD` — compte les exécutions restantes
3. `ZADD` — ajoute l'exécution actuelle si sous le quota

### Sécurité JWT
- Signé avec HS256, secret connu uniquement côté serveur
- Claims inclus : `tenantId`, `maxApps`, `maxExecutionsPer24h`, `validFrom`, `validTo`, `status`
- Vérifié à chaque requête : signature, dates, statut

---

## Docker Compose

```bash
# Tout démarrer en une commande
docker compose up
```

Cela démarre PostgreSQL, Redis et le conteneur de l'API.

---

## Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| `DATABASE_URL` | URL de connexion PostgreSQL | `postgresql://licensing:licensing_secret@localhost:5432/licensing_db?schema=public` |
| `REDIS_URL` | URL de connexion Redis | `redis://localhost:6379` |
| `JWT_SECRET` | Secret pour signer les JWT | *(obligatoire en production)* |
| `PORT` | Port de l'API | `3000` |
