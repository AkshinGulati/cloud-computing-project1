# Campus Services Portal

Campus Services Portal is a web application I built for my cloud computing project. It brings three everyday campus tasks into one place: reporting issues, finding lost items, and connecting with people for academic support. I used Firebase to see how managed cloud services could handle sign-in, data storage, and real-time updates for a browser-based application. Code for Faulty access is FAC2026.

**Live demo:** [Campus Services Portal](https://campus-services-e416e.web.app/)

## What the portal does

| Module | What you can do |
| --- | --- |
| **Campus complaints** | Report an issue with a category, location, description, and priority. Track it using a `CMS-xxxxxx` ticket code and follow updates in a timestamped timeline. |
| **Lost & Found** | Post a lost or found item with an optional photo, filter listings, respond to an open post, and mark your own item as returned. The app suggests possible matches using the item's category, location, and words in the title or description. |
| **Peer mentorship** | Post a tutoring offer or a request for help, browse posts by subject or meeting mode, and send a connection request. Post owners can accept or decline incoming requests. The sender can see the post owner's contact email after acceptance in the interface. |
| **Administration** | Review and filter complaints, assign them to faculty, manage user roles, and export the filtered complaint list as a CSV file. Administrators can also generate and remove sample records from the **Demo data** page. |

### User roles

| Role | Access in the portal | How the role is assigned |
| --- | --- | --- |
| **Student** | Submit and track their own complaints, use Lost & Found, and participate in mentorship. | Choose **Student** during registration. |
| **Faculty** | Work on assigned complaints and add progress notes. Faculty can also submit their own complaints and use Lost & Found and mentorship. | Choose **Faculty** and provide the demo registration code configured in [`firestore.rules`](firestore.rules), or have an administrator assign the role. |
| **Administrator** | View and assign complaints, update roles, export complaint records, and manage demo data. | For the first administrator in a Firebase project you control, register an account and set `users/<uid>.role` to `admin` in the Firestore console. An existing administrator can assign subsequent roles through the portal. |

### How a complaint moves through the system

1. A student or faculty member submits a complaint. The portal assigns a ticket code and sets the initial status to **Pending**.
2. An administrator reviews the complaint and assigns it to a faculty member. A pending ticket moves to **Assigned**.
3. The assigned faculty member can mark the ticket **In Progress**, add a note, and record the outcome as **Resolved** or **Rejected**.
4. The person who raised the complaint can follow the status and notes on their complaint page. Firestore listeners refresh the view as updates arrive.

## Cloud architecture

| Component | Role in the project |
| --- | --- |
| **HTML, CSS, and JavaScript** | Render the portal pages and handle forms, input filtering, and updates in the browser. |
| **Firebase Hosting** | Serves the static files in `public/` over HTTPS. |
| **Firebase Authentication** | Handles email and password registration and sign-in. Each account has a user ID that the app uses to find its Firestore profile. |
| **Cloud Firestore** | Stores user profiles, complaints, item listings, and mentorship activity. Pages subscribe to relevant documents or queries through real-time listeners. |
| **Firestore Security Rules** | Apply database access checks based on signed-in identity, role, ownership, or complaint assignment. |

The frontend loads the Firebase JavaScript SDK as browser modules. There is no separate application server or frontend build step.

### Firestore collections

| Collection | What it stores |
| --- | --- |
| `users` | User profiles and application roles. |
| `complaints` | Ticket details, priorities, assignments, status, and timeline notes. |
| `lostFound` | Lost and found listings, optional photos, and return status. |
| `claims` | Messages sent in response to lost or found items. |
| `mentorship` | Tutoring offers and requests, including subject, availability, and meeting mode. |
| `mentorRequests` | Connection requests, messages, and acceptance or decline status. |

## Repository structure

| Path | Purpose |
| --- | --- |
| [`public/index.html`](public/index.html) and [`public/dashboard.html`](public/dashboard.html) | Registration, sign-in, and the main dashboard. |
| [`public/complaints.html`](public/complaints.html), [`public/faculty.html`](public/faculty.html), and [`public/admin.html`](public/admin.html) | Complaint submission and tracking, faculty queue, and administration. |
| [`public/lostfound.html`](public/lostfound.html) and [`public/mentorship.html`](public/mentorship.html) | Lost & Found and mentorship workflows. |
| [`public/seed.html`](public/seed.html) | Generate or remove sample records. |
| [`public/css/style.css`](public/css/style.css) and [`public/js/common.js`](public/js/common.js) | Shared styles, navigation, authentication checks, and interface helpers. |
| [`public/js/firebase-config.js`](public/js/firebase-config.js) | Connects the browser app to Firebase Authentication and Firestore. |
| [`firebase.json`](firebase.json), [`.firebaserc`](.firebaserc), and [`firestore.rules`](firestore.rules) | Hosting and rules configuration, default Firebase project, and database access rules. |

## Run your own copy

You will need Git, Node.js and npm, and a Firebase project you can administer.

### 1. Clone the repository and install the Firebase CLI

```bash
git clone https://github.com/AkshinGulati/cloud-computing-project1.git
cd cloud-computing-project1
npm install -g firebase-tools
firebase login
```

### 2. Connect your copy to Firebase

1. In the [Firebase console](https://console.firebase.google.com/), create a project, register a web app, and replace the configuration values in `public/js/firebase-config.js` with the web app configuration shown in the console.
2. Enable **Email/Password** under **Authentication → Sign-in method** and create a **Cloud Firestore** database.
3. From the repository root, set `YOUR_PROJECT_ID` to your own project ID in the command below and deploy the rules.

```bash
firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
```

### 3. Preview and deploy

```bash
firebase emulators:start --only hosting --project YOUR_PROJECT_ID
```

Open the local URL printed by the CLI. This command serves the site locally. Sign-in and database operations still use the Firebase project configured in `public/js/firebase-config.js`, so use a test project for sample activity.

When you're ready to publish your copy, deploy Hosting and the Firestore rules together.

```bash
firebase deploy --only hosting,firestore:rules --project YOUR_PROJECT_ID
```

Use the Hosting URL printed by the CLI. If you only changed frontend files, you can deploy just Hosting with `firebase deploy --only hosting --project YOUR_PROJECT_ID`. See the [Firebase CLI reference](https://firebase.google.com/docs/cli/) for command and project-selection details.

## Walk through the demo

Use separate browser profiles or browsers to keep the student, faculty, and administrator sessions open at the same time.

1. **Complaints:** Submit a sample complaint as a student, assign it as an administrator, then add a progress note as faculty. Return to the student view to see the update.
2. **Lost & Found:** Post a found item, respond from a second account, then open the original account to view the response and mark the item as returned.
3. **Mentorship:** Post a request for help, send a connection request from a second account, and accept it as the post owner. Check the status from the sender's account.
4. **Administration:** In your test project, open **Demo data** to generate sample records. Try filtering the complaint list and exporting it as CSV. **Delete all sample data** removes the generated records.

## Design choices and next steps

For this project, I kept the frontend static and used Firestore listeners to show changes on open pages. For Lost & Found, the browser resizes photos and stores them inside the listing document. That kept the demo setup small and avoided adding a separate image storage service.

For a campus-wide rollout, I would replace the shared faculty registration code with approved faculty accounts, move images to Cloud Storage, and add notifications so users can receive updates when the portal is closed.
