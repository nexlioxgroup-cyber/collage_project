# Running MediFind — Step-by-Step Guide

This guide teaches you how to run the MediFind project from a clean checkout on Windows (PowerShell), with notes for macOS/Linux. Follow it top to bottom the first time.

MediFind is a **Next.js 16** app with a **PostgreSQL** database managed by **Prisma**. The database runs in **Docker** by default, so you do not need to install PostgreSQL manually.

---

## 1. What you need

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | 20 or newer | Runs Next.js, Prisma, scripts |
| npm | Included with Node | Installs dependencies |
| Docker Desktop | Current | Runs PostgreSQL in a container |
| Git | Any | Clone the project (optional if the folder already exists) |
| A browser | Chrome/Edge/Firefox | Test the app and allow location |

Verify your tools:

```powershell
node -v
npm -v
docker -v
docker compose version
```

If `node -v` prints nothing or an older version, install Node 20+ from <https://nodejs.org>.

> **PowerShell note:** if npm commands are blocked by an execution-policy error, run this once:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

---

## 2. Open the project folder

```powershell
cd D:\collage_project
```

(Use your actual path if different.)

---

## 3. Install dependencies (first time only)

```powershell
npm install
```

This also runs `prisma generate` automatically through the `postinstall` script.

---

## 4. Create your environment file

If `.env` does **not** exist yet:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Then generate a proper auth secret and paste it into `.env` for `AUTH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `.env` and make sure these values are present:

```env
DATABASE_URL="postgresql://medifind:medifind@localhost:5432/medifind?schema=public"
AUTH_SECRET="<the long random string you generated>"
APP_URL="http://localhost:3000"
DEV_AUTO_VERIFY_PHARMACIES="true"
EMAIL_VERIFICATION_REQUIRED="false"
```

> If `.env` already exists, **do not overwrite it** — just check the values.

---

## 5. Start the database

Make sure **Docker Desktop is running**, then:

```powershell
npm run db:up
```

This starts a PostgreSQL 16 container on port `5432` with:

- user `medifind`
- password `medifind`
- database `medifind`

Check it is running:

```powershell
docker compose ps
```

You should see the `postgres` service as `running`/`healthy`.

> The container uses a Docker volume, so your data survives restarts. To wipe the database entirely: `docker compose down -v` (destructive).

---

## 6. Apply database migrations

```powershell
npm run db:migrate
```

This runs `prisma migrate deploy` and creates all tables from `prisma/migrations/`.

If you are starting fresh and have no migrations applied yet, this is still the correct command.

---

## 7. Load demo data (seed)

```powershell
npm run db:seed
```

This fills the database with realistic demo data: users, pharmacies, medicines, inventory, prices, reviews, and more.

> **Warning:** the seed script deletes existing data first. Use it only for local development, or when you deliberately want to reset the demo state.

Re-run it any time with:

```powershell
npm run db:seed
```

---

## 8. Start the app

```powershell
npm run dev
```

Next.js starts with Turbopack and prints something like:

```
Local: http://localhost:3000
```

Open <http://localhost:3000> in your browser.

If port `3000` is busy, Next.js automatically uses the next free port (for example `3001`). Check the terminal for the real URL.

Leave this terminal running while you use the app. Press `Ctrl + C` to stop it.

---

## 9. Log in with demo accounts

Password for **all** demo users: `DevPassword123!`

| Role | Email | Where to go |
| --- | --- | --- |
| Customer | `customer@example.com` | `/dashboard` |
| Pharmacy owner | `pharmacy@example.com` | `/pharmacy-dashboard` |
| Admin | `admin@example.com` | `/admin` |

Registration pages:

- Customer: <http://localhost:3000/register>
- Pharmacy: <http://localhost:3000/register/pharmacy>

Because `DEV_AUTO_VERIFY_PHARMACIES="true"`, newly registered pharmacies are auto-verified in development. Set it to `false` if you want to test the admin approval flow.

Because `EMAIL_VERIFICATION_REQUIRED="false"`, you can log in without verifying email. The app still generates a verification link in development (`devVerifyUrl`) so you can test `/verify-email`.

---

## 10. Try the main features

| Page | URL |
| --- | --- |
| Home | <http://localhost:3000> |
| Medicine search | <http://localhost:3000/medicines> |
| Example medicine | <http://localhost:3000/medicine/dolo-650> |
| Pharmacy directory | <http://localhost:3000/pharmacies> |
| Map | <http://localhost:3000/map> |
| Login | <http://localhost:3000/login> |
| Register | <http://localhost:3000/register> |
| Forgot password | <http://localhost:3000/forgot-password> |

Good searches to test: `fever`, `paracitamol` (typo), `sugar`, `acidity`, `cough`, `dolo`.

The map defaults to **Nabadwip, West Bengal**, so nearby results work immediately. Click **Use my location** and allow browser location for real nearby pharmacies, or search a city/PIN.

---

## 11. Daily development workflow

Once the database exists, you usually only need two steps:

```powershell
npm run db:up   # if Docker/Postgres is not already running
npm run dev
```

If you changed `prisma/schema.prisma`, create and apply a migration:

```powershell
npx prisma migrate dev --name describe_your_change
npm run db:seed
```

> `npx prisma migrate dev` is for development only. In production use `npm run db:migrate` (`migrate deploy`).

---

## 12. Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app in development (hot reload) |
| `npm run build` | Create an optimized production build |
| `npm start` | Run the production build (requires `npm run build` first) |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests with Vitest |
| `npm run db:up` | Start PostgreSQL in Docker |
| `docker compose stop` | Stop the database container |
| `docker compose down` | Stop and remove the container (volume/data kept) |
| `npm run db:migrate` | Apply existing migrations |
| `npm run db:seed` | Reset + load demo data |
| `npm run db:push` | Push schema without a migration (quick prototyping) |
| `npx prisma studio` | Open a database browser at <http://localhost:5555> |
| `npx prisma generate` | Regenerate the Prisma client |

---

## 13. Verify everything works

Check the API health endpoint:

```powershell
Invoke-WebRequest http://localhost:3000/api/health
```

Expected response:

```json
{"success":true,"data":{"status":"ok"}}
```

Test search:

```powershell
Invoke-WebRequest "http://localhost:3000/api/search?q=fever"
```

You should get medicines like Dolo 650, Calpol 650, Crocin, and Paracetamol.

Also run:

```powershell
npm run lint
npm test
npm run build
```

All three should pass before you submit or demo the project.

---

## 14. Production-style run

To simulate production locally:

```powershell
npm run build
npm start
```

Then open <http://localhost:3000>.

Before running in production:

- Set `AUTH_SECRET` to a long random value (32+ characters).
- Set `APP_URL` / `NEXT_PUBLIC_APP_URL` to your real public URL.
- Set `DEV_AUTO_VERIFY_PHARMACIES="false"` and `EMAIL_VERIFICATION_REQUIRED="true"`.
- Use a managed PostgreSQL URL in `DATABASE_URL`.
- Never reuse the demo accounts or password.

---

## 15. Troubleshooting

### `P1001: Can't reach database server`
PostgreSQL is not running or `DATABASE_URL` is wrong.

```powershell
docker compose ps
docker compose up -d
```

If port `5432` is already used by another Postgres, either stop it or change the port mapping in `docker-compose.yml` and update `DATABASE_URL` to match.

### Docker says it cannot connect / daemon not running
Start **Docker Desktop**, wait until it says “Engine running”, then retry `npm run db:up`.

### `PrismaClientInitializationError` or “Prisma client not generated”
```powershell
npx prisma generate
npm run db:migrate
```

### Tables are missing / schema is out of date
```powershell
npm run db:migrate
```

For quick local prototyping only:

```powershell
npm run db:push
```

### I want a completely clean database
This deletes all local data:

```powershell
npx prisma migrate reset
npm run db:seed
```

### Port 3000 is already in use
Find and stop the process:

```powershell
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess
Stop-Process -Id <PID> -Force
```

Or start on another port:

```powershell
npm run dev -- -p 3001
```

### `npm.ps1 cannot be loaded` / execution policy error
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Login says invalid credentials
Make sure you re-ran `npm run db:seed` if you reset the database, and use the exact password `DevPassword123!` (case-sensitive).

### Map tiles are blank
Tiles come from OpenStreetMap and need an internet connection. No API key is required.

### Location does not work
Allow location permission in the browser. If denied, use the city/PIN search or the map’s default location (Nabadwip).

### Changes to `.env` are not picked up
Stop the dev server (`Ctrl + C`) and run `npm run dev` again.

---

## 16. Project structure at a glance

```
prisma/                 Database schema, migrations, seed script
src/app/                Pages and API routes (Next.js App Router)
src/components/         Shared UI components
src/features/           Feature-specific client components (search, map, auth, ...)
src/lib/                Core helpers: auth, db, money, hours, search, rate limiting
src/modules/            Server-side domain logic and validation
docs/                   Architecture, database, API, deployment docs
docker-compose.yml      Local PostgreSQL
.env.example            Environment variable template
```

More documentation:

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATABASE_DESIGN.md](./DATABASE_DESIGN.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## Quick start (copy-paste)

```powershell
cd D:\collage_project
npm install
Copy-Item .env.example .env
# edit .env and set AUTH_SECRET
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

Then open <http://localhost:3000> and log in with `customer@example.com` / `DevPassword123!`.
