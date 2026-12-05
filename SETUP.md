# Setting up High Score for an event

Takes about 10 minutes, once. Everything here is free (Firebase "Spark" plan + GitHub Pages).

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and click **Create a project** (any name, e.g. `high-score-event`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
   (This is invisible to players. It lets the app tell phones apart without anyone logging in.)
3. **Build → Firestore Database → Create database** → choose a location near you → start in **production mode**.
4. In Firestore, open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and click **Publish**.
5. **Project settings (gear) → General → Your apps → Web (`</>`)** → register an app (no hosting needed) → copy the `firebaseConfig` values.

## 2. Add the config

Open [`firebase-config.js`](firebase-config.js) and replace `null` with your config, e.g.

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};
```

These values are safe to commit. The Firestore rules protect the data.

## 3. Turn on GitHub Pages

Repo **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root → Save**.
After a minute the app is live at `https://kerwynregue.github.io/high-score/`.

## 4. Create your event links (once)

Open `https://kerwynregue.github.io/high-score/#setup` and tap **Create links**.
You'll land on your **admin link**. **Bookmark it and keep it private.**
Your **Data** tab now shows all three links with Copy buttons:

| Link | Who gets it | Can do |
|---|---|---|
| Admin | You only | Everything, plus show and replace links, remove leaderboard entries |
| Scorekeeper | One phone per card | Set up a card, enter scores (posts to the leaderboard) |
| Viewer | Players, spectators | Live leaderboard and card library |

**Make new link** next to the scorekeeper or viewer link replaces it; the old one stops working right away.
`#setup` only works once. Afterwards it says links already exist.

## Running the event

- Each card's scorekeeper opens the scorekeeper link, picks **Round 1** or **Round 2**, and enters names.
- **Players must use the same name in both rounds.** Capitals and extra spaces don't matter. The app suggests names already on the leaderboard and warns about Round 2 names with no Round 1 score.
- Every saved hole posts to the leaderboard. With no signal, scores wait on the phone and post once it's back. Reload the page when signal returns if they don't.
- Remove a wrong entry (e.g. a typo'd name) from the admin link's **Data** tab.

## Starting a new event

In Firestore, delete the documents in `scores` (or the whole collection). Links keep working. To also replace links, delete `config/secrets` and the `roles` collection, then run `#setup` again.
