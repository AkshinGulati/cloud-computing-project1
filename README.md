# Campus Services - complaints, Lost & Found, peer mentorship (Firebase / Google Cloud)

## Deploy (after the first setup, this is all you repeat)
```bash
firebase deploy        # uploads the website and the security rules
```
Live site: https://campus-services-e416e.web.app

## Roles
| Role | How to get it | Can do |
|---|---|---|
| Student | Register, choose Student | Submit and track own complaints, Lost & Found, mentorship |
| Faculty | Register, choose Faculty, enter the faculty code (`FAC2026`) | Work on complaints assigned to them (status + notes), mentor students |
| Administrator | Set `role` to `admin` in Firestore > users > your document | See all complaints, assign them to faculty, change roles, export CSV, seed demo data |

The faculty code is enforced in `firestore.rules`. To change it, edit `FAC2026` there and run `firebase deploy`.

## Complaint workflow
Pending -> Assigned -> In Progress -> Resolved (or Rejected). Every change adds a timestamped note, shown as a timeline to the student.
Each complaint has a ticket code (CMS-xxxxxx) and a priority (Low / Medium / High).

## Demo data
Log in as admin -> **Demo data** -> **Generate sample data**. **Delete all sample data** removes only the generated records.

## Architecture
```
Browser (HTML/JS)  --HTTPS-->  Firebase Hosting (CDN)
      |
      +--> Firebase Authentication (identity)
      +--> Cloud Firestore (NoSQL database, real-time sync)
              ^ protected by Firestore Security Rules (role-based access)
```
Collections: `users`, `complaints`, `lostFound`, `claims`, `mentorship`, `mentorRequests`.

## Notes
- Photos are resized and stored inside the Firestore document, so no paid Storage plan is needed.
- Updates appear live on every open page (Firestore real-time listeners). There are no email or push notifications.
