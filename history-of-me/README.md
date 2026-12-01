# HISTORY OF ME — 30-day private journal

A static HTML/CSS/JavaScript journal with 30 colour moods, animated paper, a greeting cartoon sticker on each page, username/password sign-in, and per-user cloud storage using Firebase Authentication + Cloud Firestore.

## Project files

- `index.html` — login screen and journal layout
- `styles.css` — responsive design, page themes, animations, paper styling
- `app.js` — Firebase login, page navigation, autosave and loading logic
- `firestore.rules` — per-user access protection for the 30 journal pages

## Important account behaviour

This starter project lets people enter a **username and password**. To keep the front end static (so it can run on GitHub Pages without a server), it converts the username internally to a Firebase Email/Password alias like `yourname@historyofme.app`. Users never need to enter that alias.

This is an app-specific login alias, **not a real email address**. Therefore this starter version does not have email-based password reset. Users must keep their username and password safe. For a public production app, add verified email recovery or a server-side username authentication flow before inviting a large audience.

## 1. Create the Firebase project

1. Open <https://console.firebase.google.com/> and sign in with Google.
2. Click **Add project**. Name it `history-of-me` (or another unique name). Finish project creation.
3. In the project overview, click the **Web** icon (`</>`) to register a web app. Give it a nickname such as `history-of-me-web`. You do not need Firebase Hosting for this setup.
4. Firebase will show a `firebaseConfig` object. Copy its values.
5. Open `app.js` in VS Code. Replace the six placeholder values inside `firebaseConfig` with the values from Firebase. Keep the quotes and commas.

## 2. Enable username/password accounts

1. In Firebase Console, open **Build → Authentication**.
2. Click **Get started** if asked.
3. Open **Sign-in method** (or **Sign-in providers**).
4. Select **Email/Password**, enable the first Email/Password switch, and save. Email link/passwordless is not needed.

## 3. Create the cloud database and protect it

1. Open **Build → Firestore Database**.
2. Click **Create database** and choose a location. Pick the region closest to the users you expect; database location is difficult to change later.
3. Start in **Production mode**.
4. Open the **Rules** tab.
5. Replace the existing rules with the complete contents of `firestore.rules` in this folder, then click **Publish**.

Do not use open/test rules for a journal. These rules allow a signed-in user to read and write only `/users/{their-own-uid}/pages/01` through `30`.

## 4. Run the site in VS Code

1. Extract this ZIP file.
2. Open the `history-of-me` folder in VS Code (`File → Open Folder`).
3. Install the VS Code extension **Live Server** by Ritwick Dey (Extensions panel).
4. Right-click `index.html` and choose **Open with Live Server**.
5. The browser should open on `http://127.0.0.1:5500` (the port may differ). Create a test username and password.
6. Write a sentence, wait about one second for **SAVED TO YOUR BOOK**, refresh the page, and sign in again. Your note should still be there.

If login gives `auth/operation-not-allowed`, Email/Password is not enabled in Firebase Authentication. If the book opens but notes do not load/save, check that you published `firestore.rules` and that the config's `projectId` is correct.

## 5. Publish with GitHub Pages

1. Create a GitHub repository, for example `history-of-me`.
2. Upload all five project files (`index.html`, `styles.css`, `app.js`, `firestore.rules`, `README.md`) to the repository root. Do not upload Firebase Admin SDK keys or service-account JSON files.
3. Open the repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish the site and open the URL shown in the Pages section.
7. In Firebase Console, open **Authentication → Settings → Authorized domains** and add your GitHub Pages host, such as `YOUR_GITHUB_USERNAME.github.io` (host only; no `https://` and no repository path).
8. Reload the Pages site and test registration, logout, login, and autosaving.

## 6. Test that accounts are separated

1. Register with a first username, write a note on page 01, and wait for the saved indicator.
2. Lock the book.
3. Register a second username and open page 01. It should be blank.
4. Sign out and back in as the first username. The first note should still be there.

## Notes / limitations

- All 30 pages are available immediately; the page number represents a journal day. The app does not enforce calendar dates or prevent users from editing earlier pages.
- Autosave runs after the user stops typing for about 750 ms. An internet connection is needed for cloud saving.
- The current login uses a username-derived alias, so there is no password-reset email. Do not reuse an important password.
- Firebase web config values are client configuration, not admin credentials. Never put a Firebase service-account key or other private server secret in `app.js` or GitHub.
- The starter limits each page to 20,000 characters in the UI and Firestore rules.
