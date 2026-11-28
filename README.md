CampusConnect (frontend prototype)

How to run
1. Unzip the folder.
2. Open index.html in a browser. No server or install needed.
3. Click "Log in", fill in your details and you're in.

Login and register
- Click "Create an account" (register.html): name, email, password, department, year.
- Then log in with that email and password on login.html.
- To try the admin page, log in as admin@campusconnect.edu with password admin123.
- Demo only: there is no server. Accounts are saved in this browser's localStorage
  (passwords are salted and hashed, but this is not real security). Each account sees
  its own reports, clubs and registrations. Clear the site data to start fresh.

What's real and what's sample
- Spaces, events, clubs, food, bus times and the three starter issues are sample
  data in js/data.js. Event dates are calculated from today's date.
- Reports, lost & found posts, club joins and event sign-ups are saved locally.
- The assistant answers from the sample data with simple keyword matching.
  It is not connected to an AI service.

Files
- js/data.js    sample data and small helpers
- js/auth.js    login / logout and page guard
- js/pages.js   scripts for dashboard, events, clubs, lost & found, assistant, food, transport, map, profile
- js/reports.js report form and My Reports
- js/admin.js   admin page
- js/spaces.js  spaces page

To connect a backend later, replace the functions in data.js and auth.js
with API calls (Node/Express + MongoDB would work well).
