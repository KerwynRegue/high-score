# Setting up High Score

You do this once (about 5 minutes, free). Scores go into a Google Sheet in your Drive. Players just open the website: no accounts, no sign-in.

## 1. Make the Google Sheet

1. Create a blank sheet at <https://sheets.new> and name it (e.g. *High Score Leaderboard*).
2. **Extensions → Apps Script.** Delete what's in the editor, paste the whole of [`google-sheet-script.gs`](google-sheet-script.gs), and tap **Save**.
3. **Deploy → New deployment →** gear icon → **Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Tap **Deploy**, then **Authorize access**, and choose your Google account. Google warns that the app isn't verified. That's expected for your own script: tap **Advanced → Go to (project name) → Allow**.
5. Copy the **Web app URL** (it ends in `/exec`).

## 2. Add the URL

Replace `null` in [`scores-config.js`](scores-config.js):

```js
window.SCORES_URL = "https://script.google.com/macros/s/AKfy...xyz/exec";
```

## 3. Turn on GitHub Pages

Repo **Settings → Pages → Deploy from a branch → `main` / root → Save**.
The site goes live at `https://kerwynregue.github.io/high-score/`.

## Running the event

- **Share the website address.** Anyone who opens it can set up a card, enter scores, and see the leaderboard.
- Each card picks **Round 1** or **Round 2**. **Players must use the same name in both rounds.** Capitals and extra spaces don't matter. The app suggests names already on the leaderboard and warns about Round 2 names with no Round 1 score.
- Each saved hole updates that player's row on the sheet's **Scores** tab. The leaderboard refreshes every 30 seconds.
- Without signal, scores wait on the phone and post when it's back.

## Fixing scores

Edit or delete rows on the **Scores** tab. The leaderboard shows the change within 30 seconds.
If that card saves another hole for the player, it rewrites their row, so make fixes after the round.

## New event

Delete the rows under the header on the **Scores** tab (or start a new sheet and deploy again).
If you ever change the script, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
