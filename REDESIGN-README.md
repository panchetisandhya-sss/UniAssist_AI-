# Uni Assist AI

Uni Assist AI is an Expo Router application with a redesigned personal-workspace dashboard.

## Run locally

1. Install Node.js and npm.
2. Copy `.env.example` to `.env` and fill in the Supabase URL and publishable key.
   Add the calendar and Gmail Google OAuth client IDs if those OAuth flows are
   configured for your deployment.
3. Install dependencies and start the web app:

   ```bash
   npm install
   npm run web
   ```

   To preview on a device, run `npm start` and scan the Expo Go QR code.

## Validation

```bash
npm run typecheck
npx expo export --platform web
```

## Feature status

- Dashboard, navigation, task controls, profile editing, login/signup, and
  settings screens are implemented.
- Supabase-backed authentication, profiles, tasks, notifications, and app
  connections require a configured Supabase project with the corresponding
  tables and row-level security policies.
- The assistant replies, priority suggestions, Gmail/calendar content, and
  weather forecast are demo data; they are not generated from live services.
- Google sign-in uses Supabase OAuth. The separate Gmail/calendar connection
  flow does not exchange OAuth authorization codes for service tokens, so those
  connections are previews rather than complete integrations.

The local `.env` file is intentionally ignored by Git. Never commit private
credentials or service-role keys; Expo `EXPO_PUBLIC_` values are included in
client builds and must not contain secrets.
