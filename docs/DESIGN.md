# TOD

TOD is a to do applications that allows users to sign up, log in, create and edit tasks and also displays info about their progress (completed tasks per day).

## Usage

Access the link: 

[https://to-do-list-frontend-nu-two.vercel.app/](https://to-do-list-frontend-nu-two.vercel.app/)

Please note that the app might open with a blank screen, which just means that the backend is being activated, which can take 50 seconds or more.

## Context & goals
TOD is a simple to do list application with the purpose of helping its users be more productive by allowing them to create tasks with names, descriptions and due dates and also allowing them to see their progress so they know how far they've come. 

It is a simple CRUD application that I built as an exercise after finishing Max Schwartzmuller's backend course. 

## Requirements

### Functional
- A user can register and log in.
- A user can create, edit, delete and mark tasks as completed.
- Tasks can be grouped into categories.
- A user can see the completed tasks for each day in a calendar.
- A user can edit their username, email address and profile picture.

### Non-functional
- Every task request is checked against the logged-in user, so users can't read or modify tasks of other users.
- Passwords are hashed.
- Input validation on the server (for email and password).
- Upload limits (JPEG and PNG images only, max size of 2MB).
- Expected data volume (I didn't think about this, but maybe you can suggest a testable amount if you think it's important, otherwise don't)
- Personal data stored: name, email, passwoord, profile pic

## Architecture overview
![alt text](../image-1.png)
The user logs in, the server creates a session and sets a cookie (with express-session) and from that point on each request to the server contains that cookie. The API reads the user from the session (where I set it during the login) and every query in the "tasks" collection is filtered by that user's ID.

## Data model (collections/tables and relations; one diagram)
![alt text](../image-2.png)

## API design (main endpoints, auth, error format)
## API design

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | / | Yes | Get tasks for logged in user (if there is a query we fetch only the tasks that match it) |
| POST | /add-task | Yes | Create task |
| GET | /edit-task/:taskId | Yes | Edit task by taskId |
| POST | /delete-task | Yes | Delete task per taskId |
| POST | /completed | Yes | Mark task completed/uncompleted |
| GET | /get-urgent | Yes | Get high-priority, uncompleted tasks from current week |
| GET | /status | No | Get authentication status and current user (or null if no user is logged in) |
| POST | /login | No | Logs user in |
| POST | /logout | No | Logs user out |
| POST | /signup | No | Signs user up |
| POST | /reset | No | Sends an email with a link to reset the password |
| POST | /reset | No | Sends an email with a link to reset the password |
| POST | /new-password | No | Updates the password in the database |
| GET | /reset:token | No | Checks that the reset link in the email is valid |
| GET | /user | Yes | Get the logged in user |
| POST | /user | Yes | Update user |
| GET | /period | Yes | Get the time period between the oldest created task in the db and the newest one |
| GET | /completed | Yes | Get completed tasks in the period from above |

### Errors
All errors use the same shape, for example:
{ message: "Creating task failed!" } 

## Key decisions & alternatives

### Sessions (express-session, MongoDB store) instead of JWT
Why: I went with sessions instead of JWT because I followed Max's Node.js course and I wanted to practice.
Alternatives: JWT in localStorage (this is exposed to XSS), JWT in an httpOnly cookie (still needs CSRF protection).
Trade-offs: needs a store and CSRF protection. Because my frontend (Vercel) and backend (Render) are on different sites, I need cross-site cookies, which led to CSRF errors.
Status: planning to proxy the API so the browser sees one origin.

### MongoDB
Why: It was part of Max's course and the document model felt easy.
Alternatives: PostgreSQL
Trade-offs: Schema flexibility vs contraints, joins and transactions.
Status: learning PostgreSQL and planning to migrate the app

### Styled-components with Bootstrap:
Why: I used Bootstrap because I wanted something quick and predictable for layout and general components (like forms) and Styled-components because I wanted more flexibility for custom design on other components.
Alternatives: Tailwind or CSS Modules
Trade-offs: Two styling systems, specificity problems, bigger bundle.
Status: Thinking about implementing CSS Modules since Styled-components is in maintenance mode.

## Security & privacy considerations

| Threat | Measure |
|---|---|
| Stolen passwords | Hashed with bcrypt — never stored in plain text |
| Session theft | Server-side sessions in MongoDB, 24 h lifetime; httpOnly cookie, `secure` and `sameSite=none` in production |
| CSRF | Token required on requests that perform changes in the database/on the server |
| Reading other users' data | Every task query is filtered by the logged-in user's ID |
| Malicious input | Server-side validation with express-validator |
| Bad uploads | JPEG/PNG only, max 2 MB |
| Leaked secrets | Session secret and DB credentials in environment variables |

Known gaps: [no rate limiting on login], [session isn't regenerated on login], [uploads are filtered by the declared MIME type (JPEG/PNG), not by file contents, planning on verifying the actual file signature]

Privacy: the app stores username, email, hashed password and profile picture. Nothing is shared with third parties. No functionality to delete one's account implemented yet.

## Testing & deployment plan

### Testing
Current: manual testing only for now
Plan:
    1. Integration tests (Jest or Vitest + Supertest) for register/login and for task ownership, against a separate test database
    2. Validation tests for bad input
    3. Run them automatically on every push with GitHub Actions

### Deployment
- Frontend: Vercel, built from main
- Backend: Render free tier [auto-deploy from main]; cold start ~50s
- Database: [MongoDB Atlas]
- Config: 

Backend (Render)
| Name | Purpose |
|---|---|
| MONGODB_URI | Database connection string |
| RESEND_KEY | Resend API key to send emails |
| NODE_ENV | Describes whether working in Development or Production |
| PORT | Port the Node.js server starts on |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Cloudinary information to store images |
| SESSION_COOKIE | Random string to use with express-session |

Frontend (Vercel)
| Name | Purpose |
|---|---|
| VITE_API_URL | Base URL of the backend API |

## Risks, open questions, future improvements

### Risks

| Risk | Impact | Status |
|---|---|---|
| Cross-site session cookie (Vercel + Render) | Login may be blocked in some browsers | Plan: proxy API through Vercel or use one domain |
| Cold start of ~50 s | Users could think app is not working | Accepted on free tier |

### Open questions

- Why do "invalid CSRF token" errors appear? (currently investigating)
- Sessions vs JWT: is it worth switching, or is the deployment topology the real cause?
- Is the CSRF package still maintained?