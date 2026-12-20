# Char Chitti 🃏 (4 Chits)

A mobile-first online multiplayer party game for 3–10 players. Built with React (Vite), Tailwind CSS, `lucide-react` and Firebase Realtime Database.

**How it plays:** everyone gets 4 chits. On your turn, pass one chit to the next player (clockwise). The moment you hold 4 matching chits, hit **CLAIM WIN & TAP!**. Everyone else must hit **TAP NOW!** as fast as they can. The slowest tapper loses the round. Tap times use Firebase `serverTimestamp()`, so the order is fair.

Scoring: 1st = 100, last = 0, others spread evenly (6 players: 100, 80, 60, 40, 20, 0). The claimer is always 1st.

## 1. Set up Firebase (5 minutes)

1. Create a project at https://console.firebase.google.com
2. **Build → Realtime Database → Create database** (any region, start in locked mode).
3. **Build → Authentication → Sign-in method → Anonymous → Enable.** Players are signed in anonymously so the rules can tell them apart and keep each hand private.
4. **Project settings → Your apps → Web (`</>`)**, register an app, copy the config.
5. Paste the values into `firebaseConfig` in **`src/firebase.js`**. Make sure `databaseURL` is included.
6. **Realtime Database → Rules**: paste the contents of **`database.rules.json`** and click Publish.

## 2. Run locally

```bash
npm install
npm run dev
```

Open the printed URL in two or three browser windows (use a private window for each extra player, since anonymous identities are stored per browser profile).

## 3. Deploy to GitHub Pages (automatic)

A workflow in `.github/workflows/deploy.yml` builds and publishes the game on every push to `main`.

1. Create an empty GitHub repo and push this folder to it (branch `main`).
2. Repo **Settings -> Pages -> Build and deployment -> Source: GitHub Actions**.
3. Repo **Settings -> Secrets and variables -> Actions -> New repository secret**. Add these seven secrets, using the values from your Firebase web config:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
   (Or skip the secrets and paste the keys straight into `src/firebase.js`.)
4. Open the **Actions** tab, wait for "Deploy to GitHub Pages" to turn green. Your game is at `https://<your-username>.github.io/<repo-name>/`.
5. In Firebase **Authentication -> Settings -> Authorized domains**, add `<your-username>.github.io`.

Invite links work as `https://<your-username>.github.io/<repo-name>/?room=ABC123`.

## 4. Or deploy to Vercel


1. Push this folder to GitHub.
2. On https://vercel.com choose **Add New → Project**, import the repo. Vercel detects Vite automatically (build: `npm run build`, output: `dist`).
3. Deploy. Invite links look like `https://your-app.vercel.app/?room=ABC123`.

If your Firebase project restricts domains, add your Vercel domain under **Authentication → Settings → Authorized domains**.

## Project layout

```
src/
  firebase.js          <- paste your Firebase keys here
  App.jsx              <- screen routing, auth, room join/leave, resume after refresh
  hooks/useRoom.js     <- live room subscription (public state + my private hand)
  lib/gameLogic.js     <- categories, deck, dealing, win check, ranking, scoring
  lib/roomApi.js       <- every Firebase read/write
  lib/sound.js         <- Web Audio synthesized sounds + mute
  components/          <- Landing, Lobby, Game, Table, Chit, Results, Header, Avatar
database.rules.json    <- Realtime Database security rules
```

## Data model

```
rooms/{CODE}/pub      public: hostId, status, round, order[], turn, passCount, lastPass,
                      players{}, race{by,cat,at}, taps{uid: serverTimestamp}, rounds{n: results}
rooms/{CODE}/hands/{uid}    private hand (only that player can read it)
rooms/{CODE}/pending/{uid}  chit just passed to that player (private)
```

## Good to know

- 10 chit categories exist (Samosa, Chai, Rickshaw, Bollywood, Cricket, Monsoon, Jalebi, Mango, Patang, Dhol). A room of N players uses the first N, with 4 identical chits each (6 players = 24 chits).
- Refreshing the page puts you back in your room. A player who closes the app mid-game shows as offline; if it is their turn, the host gets a **re-deal** button so the game never gets stuck.
- If someone never taps, the round ends after 15 seconds and they count as last.
- Sounds are generated with the Web Audio API; there are no audio files. The mute toggle is in the header and is remembered.
- Security note: hands are private by rules, but this is a friendly party game. A determined cheater with dev tools could try to write arbitrary data, so do not use it for money.
