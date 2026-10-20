# VeloceQivra — foundation starter

An initial monorepo for VeloceQivra: native Android (Kotlin + Jetpack Compose) and a Next.js + TypeScript API backed by PostgreSQL/Prisma.

## What is implemented
- Next.js API health check (`GET /api/health`).
- Personalization settings API (`GET /api/settings`, `PUT /api/settings`) backed by Prisma/PostgreSQL.
- API validation for settings and a development-only demo user identity (`demo-user`). **Replace this with real authentication before any public/beta deployment.**
- Android Compose screen for editing core global personalization preferences and saving/loading through the API.
- Environment examples and local PostgreSQL via Docker Compose.

## Prerequisites
- Node.js 20.9+ and npm
- Docker Desktop (or another Docker-compatible engine) for PostgreSQL
- Android Studio with a current Android SDK and JDK 17
- VS Code (optional but recommended)

## Start backend
From this folder:

```bash
cd backend
cp .env.example .env
# Start the database from the repository root in another terminal:
cd ..
docker compose up -d db
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

API runs at `http://localhost:3000`. Check `http://localhost:3000/api/health`.

For a physical Android device, `localhost` means the phone itself. Set the Android app's API base URL to your computer's LAN IP (e.g. `http://192.168.1.20:3000`) and make sure the phone and computer share a network. Android cleartext HTTP is enabled for local development only; use HTTPS before release.

## Start Android app
1. Open `android/` in Android Studio.
2. Let Gradle sync and install the required SDK packages if prompted.
3. Run the `app` configuration on an emulator or Android device.
4. Emulator default API URL is `http://10.0.2.2:3000/`. For a physical device, edit `android/gradle.properties` and set `VELOCEQIVRA_API_BASE_URL=http://YOUR_COMPUTER_LAN_IP:3000/` (include the trailing slash).

## Important limitations before production
- The `demo-user` identity is a development placeholder, not authentication or tenant isolation.
- WhatsApp integration is intentionally not connected. Personal WhatsApp and WhatsApp Business capabilities must be validated separately and require platform/vendor approval or supported API access where applicable.
- No messages are sent by this starter. Do not enter real user conversations.
- Production needs authentication, authorization, encrypted secrets, audit logs, rate limits, consent/retention/deletion flows, secure transport, and backend-enforced subscription entitlements.
- No external credentials are needed for the local foundation. A hosted database, AI provider, WhatsApp Business Platform, payment provider, and production signing/release all require separate setup and/or credentials.

## Validation
Run `npm run typecheck` and `npm run lint` inside `backend/`. Android compilation can be run from `android/` with `./gradlew assembleDebug` (Windows: `gradlew.bat assembleDebug`) after Android Studio/SDK setup.
