# Shoe Tracker

Tracks km on running shoes using data from your Strava account. The user can either start tracking their shoes fresh or add starting km if they have already used them and estimate how much they ran in them.

![Shoe Tracker dashboard](demo.jpg)


## Security

**Login CSRF protection:** when login starts, the app generates a random OAuth `state`
value. It stores it in a short-lived httpOnly cookie and sends it to Strava in the
authorize URL. Strava returns the same `state` to the callback, which only creates a
session if it matches the cookie. This stops an attacker from logging a victim into the attacker's account with a forged callback link.

## Tech Stack
Next.js 16, Prisma 7 + PostgreSQL, Strava OAUTH, tailwind 

## Environment variables

Put these in `.env` in the project root (`.env.example` is a template).

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret used to sign the session JWT (long random string, e.g. `openssl rand -base64 32`) |
| `NEXT_PUBLIC_STRAVA_CLIENT_ID` | Client ID of your Strava API app |
| `STRAVA_CLIENT_SECRET` | Client secret of your Strava API app |
| `APP_URL` | Base URL of the app, used for the OAuth callback (`http://localhost:3000` locally) |

## Getting started

Prerequisites: Node.js 20.9+, a PostgreSQL database, and a [Strava API app](https://www.strava.com/settings/api) with **Authorization Callback Domain** set to `localhost`.

```bash
npm install
cp .env.example .env      # then fill in the values above
npx prisma migrate dev    # create the database tables
npx prisma generate       # generate the Prisma client into src/generated/prisma
npm run dev               # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Design Choices
    distance is stored in meters not in km because the strava api also returns the distance in meter format, not km

## Project structure

```
prisma/
  schema.prisma            database models
  migrations/              SQL migrations
public/shoe_models/        placeholder shoe images
src/app/
  page.tsx                 redirects to /login
  login/                   "Login with Strava" page + error messages
  dashboard/               main page: shoes list, add shoe, sync
  shoes/
    actions.ts             Server Actions: add shoe, set default shoe
    new/                   full-page add-shoe form
    _components/           ShoeForm, ShoeCard, ShoeList, AddShoePanel
  activities/
    actions.ts             Server Action: sync activities from Strava
    _components/           SyncButton
  account/
    actions.ts             Server Action: re-import all activities
    _components/           AccountMenu, ProfilePhoto
  api/auth/
    strava/route.ts        starts OAuth: sets state cookie, redirects to Strava
    callback/route.ts      OAuth callback: checks state + scopes, creates session
src/lib/
  prisma.ts                Prisma client singleton
  auth/session.ts          JWT session cookie (create, read, verify, destroy)
  strava/
    oauth.ts               code -> tokens exchange, user upsert
    token.ts               refreshes expired access tokens
    activities.ts          fetches activities from the Strava API
    mappers.ts             Strava objects -> app types
  activities/
    sync.ts                sync / re-import orchestration
    service.ts             saves activities (running/walking types only)
  shoes/
    service.ts             shoe CRUD + km calculation, scoped by userId
    defaultImages.ts       fallback images for shoes without one
src/types/                 shared TS types (Strava, session, shoe, activity)
```

## Data model

```mermaid
erDiagram
    User ||--o{ Shoe : "owns (UserShoes)"
    User |o--o| Shoe : "defaultShoe"
    User ||--o{ Activity : "has"
    ShoeModel |o--o{ Shoe : "model of"
    Shoe |o--o{ Activity : "counts towards"

    User {
        String id PK
        String stravaAthleteId UK
        DateTime lastSyncedAt
        String defaultShoeId FK
    }
    Shoe {
        String id PK
        String name
        Float startingDistanceMeters
        Boolean isRetired
        String userId FK
        String shoeModelId FK
    }
    ShoeModel {
        String id PK
        String brand
        String model
        ShoeModelSource source
        String sourceUrl UK
    }
    Activity {
        String id PK
        String stravaActivityId UK
        Float distanceMeters
        DateTime startDate
        String shoeId FK
        String userId FK
    }
```

Total km for a shoe = `startingDistanceMeters` + the sum of `distanceMeters` of its activities.



## Login flow (Strava OAuth)

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Start as /api/auth/strava
    participant Strava
    participant Callback as /api/auth/callback
    participant OAuth as lib/strava/oauth
    participant Session as lib/auth/session
    participant DB as PostgreSQL

    User->>Browser: click "Login with Strava"
    Browser->>Start: GET
    Start-->>Browser: set state cookie + redirect to Strava authorize
    Browser->>Strava: authorize (client_id, scope, state)
    User->>Strava: approve scopes
    Strava-->>Browser: redirect to callback (?code, state, scope)
    Browser->>Callback: GET ?code&state&scope

    alt state mismatch, access denied or missing scope
        Callback-->>Browser: redirect /login?error=...
    else ok
        Callback->>OAuth: handleOAuthCallback(code)
        OAuth->>Strava: exchange code for tokens
        Strava-->>OAuth: access + refresh token, athlete
        OAuth->>DB: upsert User
        DB-->>OAuth: User
        OAuth-->>Callback: User
        Callback->>Session: createSession(user.id)
        Session-->>Callback: JWT session cookie set
        Callback-->>Browser: clear state cookie + redirect /dashboard
    end
```

Activities are not synced at login. Sync only runs when you trigger it yourself, from the activities page or the account menu.
