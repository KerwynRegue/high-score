# Setting up High Score

You do this once (about 10 minutes, all free). After that, players just open the website: no accounts, no sign-in.

## 1. Create the Firebase database

1. Go to <https://console.firebase.google.com> and tap **Create a project** (any name). Google Analytics isn't needed.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
   Players never see this. It just lets the app tell phones apart.
3. **Build → Firestore Database → Create database** → pick a location near you → **production mode**.
4. Open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and tap **Publish**.
5. **Project settings (gear) → General → Your apps → Web (`</>`)** → register an app → copy the `firebaseConfig` values.

## 2. Add the config

Replace `null` in [`firebase-config.js`](firebase-config.js) with your config:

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

These values are safe to commit.

## 3. Turn on GitHub Pages

Repo **Settings → Pages → Deploy from a branch → `main` / root → Save**.
The site goes live at `https://kerwynregue.github.io/high-score/`.

## 4. Create your admin link (once)

Open `https://kerwynregue.github.io/high-score/#setup` and tap **Create admin link**.
You'll land on your admin link. **Bookmark it and keep it private.**

## Running the event

- **Share the website address with everyone.** Anyone who opens it can set up a card, enter scores, and see the live leaderboard.
- Each card picks **Round 1** or **Round 2** at setup. **Players must use the same name in both rounds.** Capitals and extra spaces don't matter. The app suggests names already on the leaderboard and warns about Round 2 names with no Round 1 score.
- Without signal, scores wait on the phone and post when it's back (reload if they don't).
- **Admin tools** (your admin link → **Data** tab): copy the website link, remove wrong leaderboard entries, or replace your admin link.

## Starting a new event

In Firestore, delete the documents in `scores`. Your admin link keeps working.
