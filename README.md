# BCA Study Hub — GitHub Pages + Firebase Multi-User App

100% static frontend ready for **GitHub Pages** (`https://<username>.github.io/<repo>/`), powered by **Firebase Authentication** and **Cloud Firestore** (`study-tracker-75137`).

## Files
- `index.html` — Responsive UI shell (Student Portal + Hidden Admin Portal at `#admin-portal`)
- `styles.css` — Dark theme styling
- `firebase-init.js` — Shared Firebase configuration (Auth, Firestore, Storage) & route check
- `app.js` — Student auth, real-time Firestore sync, class isolation guards, 3-level syllabus tracking, PDF library viewer, AI unit quizzes, leaderboards, chat & settings
- `admin.js` — Hidden Admin Portal (Username + Password + 6-digit Email OTP, Students by Class, Full Student Details, All-Semester Scoreboards & Unit Leaderboards, PDF Upload/Delete, CSV export)
- `syllabus-data.js` & `revision-helpers.js` — Complete University of Lucknow NEP-2020 6-semester BCA syllabus (`NBCA-101`–`NBCA-6044`) structured as **Unit → Main Topic → Sub-Topic**
- `quiz-bank.js` & `quiz-engine.js` — Built-in local AI quiz generator (no external API key required)
- `firestore.rules` & `storage.rules` — Hardened security rules enforcing per-semester class isolation & admin-only PDF management
- `.nojekyll` — Ensures GitHub Pages serves ES modules cleanly

---

## Step 1: Publish Security Rules in Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/) → project **study-tracker-75137** → **Firestore Database → Rules**.
2. Copy the entire contents of `firestore.rules`, paste it into the Rules editor, and click **Publish**.
3. *(Optional for PDFs > 650 KB)* Enable **Storage** in Firebase Console → **Storage → Rules** → paste `storage.rules` and click **Publish**. (PDFs ≤ 650 KB save directly in Firestore automatically without Firebase Storage, and external `https://` PDF links work for any file size.)
4. Ensure **Authentication → Sign-in method → Email/Password** is enabled, and add `<your-username>.github.io` under **Authentication → Settings → Authorized domains**.

## Step 2: Set Up the Hidden Admin Account & Email OTP
The Admin Panel is completely hidden from the student UI and only opens at `#admin-portal` (e.g. `https://yashverma1611.github.io/bca-study-hub/#admin-portal`).

1. **Create Admin Auth User in Firebase Console:**
   - Go to **Authentication → Users → Add user**.
   - Email: `<your_admin_username>@admin.study-tracker.local` (for example, `yashadmin@admin.study-tracker.local`) — this maps to your Admin Username (`yashadmin`).
   - Password: set a strong admin password.
   - Copy the newly created **User UID**.
2. **Create `admins/{UID}` Document in Firestore:**
   - Go to **Firestore Database → Data → Start collection** → Collection ID: `admins`, Document ID: `<paste User UID>`.
   - Add fields:
     - `uid` (`string`): `<paste User UID>`
     - `username` (`string`): `yashadmin`
     - `email` (`string`): your real Gmail address where 6-digit OTPs will be sent (e.g. `90yashkumar@gmail.com`)
     - `active` (`boolean`): `true`
3. **Configure EmailJS (Free, Built for GitHub Pages) to deliver the 6-digit OTP:**
   - Sign up free at [emailjs.com](https://www.emailjs.com/), connect your Gmail service, and create a template containing `{{to_email}}`, `{{otp_code}}`, `{{admin_username}}`, and `{{expires_minutes}}` (set the template's **To Email** to `{{to_email}}`).
   - Add these 3 string fields to your `admins/{UID}` Firestore document (never committed to public GitHub code!):
     - `emailjsServiceId` (`string`)
     - `emailjsTemplateId` (`string`)
     - `emailjsPublicKey` (`string`)
   *(Alternatively, set `otpWebhookUrl` to a Google Apps Script / serverless endpoint accepting `{ to_email, otp_code, username }`.)*

## Step 3: Deploy on GitHub Pages
Upload all files inside `bca-study-hub-pages` directly into the root of your GitHub repository and enable **Settings → Pages → Deploy from a branch → `main` / `/ (root)`**.
- Student portal: `https://yashverma1611.github.io/bca-study-hub/`
- Hidden Admin portal: `https://yashverma1611.github.io/bca-study-hub/#admin-portal`
