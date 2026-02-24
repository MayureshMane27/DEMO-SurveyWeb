
Edu Survey - Presentation Pack
===============================

What this is:
- A simple, frontend-only demo of the "Edu Survey" website for collecting government school condition data.
- No server or installation required. Uses browser localStorage to store officers and survey submissions.
- Includes both LIGHT and DARK themes (toggle available in the top navigation).

How to run:
1. Unzip the package.
2. Open 'index.html' in a modern browser (Chrome/Edge/Firefox).
3. Use the "Toggle Theme" button in the header to switch between Light and Dark modes.
4. Flow to demo:
   - Fill Survey (anyone can submit)
   - Officer Signup (creates a local account and logs you in)
   - Dashboard (visible only after login) to view submissions

Files included:
- index.html, survey.html, confirmation.html, signup.html, login.html, dashboard.html, logout.html
- styles.css, app.js
- screenshots/ (sample images for both light and dark mode)
- SNAPSHOTS_FOR_REPORT.txt (ready-to-paste text for Chapter 5 of your report)

Notes for presentation:
- This demo stores data only on the device/browser used. Clear browser storage to reset.
- Passwords are hashed with SHA-256 in this demo (client-side) but this is NOT production-grade security.
- For a deployable system, a backend + database + secure password hashing is required.

If you want, I can convert this into a Node.js + SQLite minimal backend next.

