# BCA Study Hub — GitHub Pages + Firebase Multi-User App

100% static frontend ready for **GitHub Pages** (`https://<username>.github.io/<repo>/`), powered by **Firebase Authentication** and **Cloud Firestore** (`study-tracker-75137`).

## Files
- `index.html` — Responsive UI shell (Auth, Study Tracker, PYQs & Important, Scoreboard, Class Chat, Settings, AI Quiz modal)
- `styles.css` — Dark theme styling
- `app.js` — Firebase Auth, Firestore real-time sync, class isolation guards, leaderboards, chat & settings
- `syllabus-data.js` — Complete 6-semester BCA syllabus (Semester 3 preserves your original 5 subjects)
- `revision-seed.js` & `revision-helpers.js` — Curated PYQs & Very Important questions for all 6 semesters
- `quiz-bank.js` & `quiz-engine.js` — Built-in local AI quiz generator (no external API key required)
- `firestore.rules` — Hardened Firestore security rules enforcing per-semester class isolation
- `.nojekyll` — Ensures GitHub Pages serves ES modules cleanly

---

## Step 1: Publish Security Rules in Firebase Console (One-Time)
1. Open [Firebase Console](https://console.firebase.google.com/) → project **study-tracker-75137** → **Firestore Database → Rules**.
2. Copy the entire contents of `firestore.rules`, paste it into the Rules editor, and click **Publish**.
3. Ensure **Authentication → Sign-in method → Email/Password** is enabled, and add `<your-username>.github.io` under **Authentication → Settings → Authorized domains**.

## Step 2: Deploy on GitHub Pages
Upload/push the contents of `bca-study-hub-pages` to a GitHub repository (or inside your `yashverma1611.github.io` repository):
```powershell
git init
git add .
git commit -m "Deploy multi-user BCA Study Hub for GitHub Pages"
git branch -M main
git remote add origin https://github.com/yashverma1611/bca-study-hub.git
git push -u origin main
```
Then go to **GitHub → Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)`**.
Your app will be live at `https://yashverma1611.github.io/bca-study-hub/`.
