# AmILost

Room-level navigation for UT Austin's Gates Dell Complex, plus student-org events.

```bash
npm install
npm test            # unit tests (no Firebase needed)
npx tsc --noEmit    # type check
npx expo start      # run the app (w = browser, QR code = Expo Go on a phone)
```

Maps, search, routes and arrows never need the internet or an account. Accounts, organizations and org
events are an extra on top (Firebase).

## Checks (from a fresh clone, no Firebase needed)

```bash
npm install
npm test                                   # all unit tests
npx jest src/routing.test.ts --verbose     # route tests: expected routes worked out by hand (docs/dijkstra.md)
npx jest src/baseline.test.ts --verbose    # baseline: "fewest stops" routes on the same trips (output in docs/baseline.log)
sh scripts/check-start.sh                  # route tests on the starting commit (fail) and on this one (pass); output in docs/check-start.log
```

Demo path: `npx expo start` → Home → Room 3.304 → Directions → Start → Next … → Arrived (starting from the main entrance; turn on
Elevator only in Settings to see the elevator route).

## Starting point and what we built

- Starting point: tag `start` (commit 944f7cc): the Expo SDK 58 `blank-typescript` template with react-native-svg, web and Jest
  added. No map, graph or routing. We wrote no code for this project before it. See everything we changed with
  `git diff --stat start..main`.
- Reused: Expo SDK 58, React Native 0.88.1, react-native-svg 15.16.0, react-native-safe-area-context 5.11, Firebase JS SDK 13.4,
  jest-expo 58, Google Fonts (IM Fell English, Libre Franklin, Pinyon Script), UT's GDC floor plans, one CC BY 4.0 photo
  (credited in Settings). Versions are in `package.json`.
- Built by us (with agent help, see below):
  - **Map data and editor**: the graph of rooms, hallways, stairs and elevators for floors 1–7 (`src/data/gdc.ts`), the in-app
    editor that made it (`src/screens/EditorScreen.tsx`, `src/editGraph.ts`) and its data checks (`src/data/gdc.test.ts`).
  - **Routing and directions**: Dijkstra with an Elevator-only option (`src/routing.ts`), turn-by-turn steps (`src/directions.ts`),
    re-routing from a nearby place ("I'm lost", `src/lost.ts`).
  - **Orgs and events**: accounts, organizations, invite and claim codes, events and calendar import on Firebase
    (`src/orgs/`, `src/calendar/`, `firestore.rules`).
  - The screens and the storybook look (`src/screens/`, `src/components/`, `src/theme.ts`).

## How we used agents

We used Claude as a coding agent. We made the decisions (what to build, the map-as-graph design, turn thresholds, the look) and
checked its output: we reviewed every agent-drafted map point against the floor plans (floor 2: 6 of 106 points moved, 9 added),
worked out route answers by hand before the code ran, broke code on purpose to see tests fail, and tested on a real iPhone.
`NOTES.md` logs each decision, what the agent did, and what we checked.

## Scope changes

- **Whole project:** our proposal was a song-to-rhythm-game app. After the proposal we switched to AmILost, with the
  instructor’s OK: as Think Lab course assistants we’re always asked where GDC rooms are, and more non-CS students
  (SDS and Informatics are joining CS in the School of Computing) now come to GDC events and get lost.
- **Whole campus → GDC:** we first planned room-level directions for the whole UT campus. With a couple of weeks to
  build and check it, we cut the scope to one building (GDC, all 7 floors) and spent the time on features that make it
  useful there: Elevator only, "I'm lost" re-routing, and org events with directions to their rooms. Other buildings
  are future work.
- **Calendar source:** the UTCS iCal feed was dropped (only 4 of its 28 events listed a room); orgs now own their events
  (post by hand or import their calendar).
- **Cut / not done:** no live location (the user picks where they start); floors 5–7 were drafted by the agent and are not yet
  reviewed by us; the 34 security-rules tests pass on the emulator (`docs/rules-tests.log`) but the live project is not
  re-checked automatically. See `NOTES.md` → Limitations.

## Firebase: accounts, organizations, events

What lives where (details in `docs/tasks/events.md` and the comments in `firestore.rules`):

- `src/firebaseConfig.ts` is the project's **public** web config (every Firebase app ships it).
- `firestore.rules` decides who can read and write what; Firebase enforces it on its servers.
- `secrets/` is gitignored. `secrets/firebase-admin.json` (the admin key) is used **only** by the seed script.
  Never commit it, paste it anywhere, or put it in the app.

### One-time setup of the live project (Firebase console)

1. **Build → Firestore Database → Create database** (production mode). Until this is done, every org screen fails: the Cloud Firestore API is off for the project.
2. **Build → Authentication → Sign-in method → Email/Password** on.
3. Publish the rules and fill in the data (commands below): `npx firebase deploy --only firestore:rules --project amilost`, then `npm run seed:live`.

### Run the app against the live project

`npx expo start`, open Settings → "Sign in or create account". (The Email/Password sign-in method must be turned
on in the Firebase console → Authentication.)

### Run it with no live project (the emulator)

Needs **Java 21 or newer** (e.g. the Temurin 21 installer from adoptium.net, or `brew install openjdk@21`). `firebase-tools` and `firebase-admin` come with `npm install`.

```bash
npm run emulators                                   # Auth + Firestore emulators, then fills them with demo data
EXPO_PUBLIC_USE_EMULATOR=1 npx expo start          # in a second terminal: the app talks to the emulators
```

On a phone, tell the app where your laptop is: `EXPO_PUBLIC_EMULATOR_HOST=192.168.x.x EXPO_PUBLIC_USE_EMULATOR=1 npx expo start`
(the laptop's address on your Wi-Fi). Emulator data disappears when you stop it.

**Demo accounts and codes (emulator only):**

| What | Value |
|---|---|
| Officer account (runs ACM) | `demo-admin@example.com` / `demo1234` |
| Student account (member of nothing) | `demo-student@example.com` / `demo1234` |
| Invite code for the private "Demo Study Group" | `DEMO42` |
| Claim codes (become an officer) | `<ORG>-CLAIM`: `ACM-CLAIM`, `WICS-CLAIM`, `HACS-CLAIM`, `FOCS-CLAIM`, `UTCS-CLAIM`, `AMAZE-CLAIM`, `CONVERGENT-CLAIM`, `NLL-CLAIM`, `LARG-CLAIM`, `AMRL-CLAIM`, `ROBIN-CLAIM`, `DIRP-CLAIM`, `DEMO-CLAIM` |

Try it: sign in as the student → Organizations → Demo Study Group → join with `DEMO42` → Find events shows its
members-only event. Sign in as the officer → ACM → Admin tools → post a members-only event.

### Seed commands

```bash
npm run seed:dry        # reads data/*.ics and prints how many events each org would get; touches nothing
npm run seed:emulator   # seeds the running emulators (npm run emulators already does this)
npm run seed:live       # seeds the LIVE project; refuses to run without secrets/firebase-admin.json
```

The live seed creates the orgs (all `claimed: false`), imports `data/acm-cal.ics`, `hacs.ics` and `wics.ics`
(last 30 days + upcoming) as public events, and makes one random **claim code per org**, saved in
`secrets/claim-codes.txt` (gitignored). Hand each code to that org's officers privately; they enter it under
"I'm an officer" on the org's page. Running it again keeps existing orgs, claims and codes.
To give an org a calendar link for the in-app Import screen, add `data/calendar-urls.json`
(`{ "acm": "https://…/basic.ics" }`) before seeding.

### Security rules

```bash
npm run test:rules      # starts the Firestore emulator, runs src/rules/firestore.rules.test.ts, stops it (Java 21+)
npx firebase deploy --only firestore:rules --project amilost   # publishes firestore.rules to the live project
```

`npm test` does not run the rules tests (they need the emulator).

### Refreshing calendars

- **Org calendars:** an officer opens Admin tools → Import calendar, pastes the Google Calendar "public address in
  iCal format", previews, and imports. Importing again updates events instead of adding copies.
- **Files in `data/`** (`acm-cal.ics`, `hacs.ics`, `wics.ics`) are only the seed's starting data. Replace the file and
  run the seed again to refresh it.
