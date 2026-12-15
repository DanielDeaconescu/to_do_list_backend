# TOD

TOD is a to do applications that allows users to sign up, log in, create and edit tasks and also displays info about their progress (completed tasks).

## Usage

Access the link: 

[https://to-do-list-frontend-nu-two.vercel.app/](https://to-do-list-frontend-nu-two.vercel.app/)

Please note that the app might open with a blank screen, which just means that the backend is being activated, which can take up to 50 seconds.

## Context & goals
TOD is a simple to do list application with the purpose of helping its users be more productive by allowing them to create tasks with names, descriptions and due dates and also allowing them to see their progress in order to see how far they've come. 

It is a simple CRUD application that I built as an exercise after finishing Max Schwartzmuller's backend course. 

## Requirements
### Functional
- A user can register and log in.
- A user can create, edit, delete and mark tasks as completed.
- Tasks can be grouped into categories.
- A user can see the completed tasks for each day in a calendar.
- A user can edit their username, email address and profile picture.

### Non-functional
- Every task request is checked against the logged-in user, so users can't read or modify others' tasks.
- Passwords are hashed.
- Input validation on the server (for email and password).
- Upload limits (JPEG and PNG images only, max size of 2MB).
- Expected data volume (I didn't think about this, but maybe you can suggest a testable amount if you think it's important, otherwise don't)
- Personal data stored: name, email, passwoord, profile pic

## Architecture overview
![alt text](image-1.png)
The user logs in, the server creates a session and sets a cookie (with express-session) and from that point on each request to the server contains that cookie. The API reads the user from the session (where I set it during the login) and every query in the "tasks" collection is filtered by that user's ID.

## Data model (collections/tables and relations; one diagram)
![alt text](image-2.png)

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

## Key decisions & alternatives (why sessions, why Mongo or Postgres, why this structure)

Decisions: for each, state what you chose, the alternatives, why, and the trade-off. Cover sessions vs JWT, Mongo vs Postgres, the cross-site cookie setup, and styled-components with Bootstrap.

### Sessions (express-session, MongoDB store) instead of JWT
**Why:** I followed Max's course to practice the approach. Sessions keep the session ID in an httpOnly cookie, and I can end one on the server.
**Alternatives:** JWT in localStorage (exposed to XSS, hard to revoke), JWT in an httpOnly cookie (still needs CSRF protection).
**Trade-offs:** needs a store and CSRF protection. Because my frontend (Vercel) and backend (Render) are on different sites, I need cross-site cookies, which led to CSRF errors.
**Status:** investigating; planning to proxy the API so the browser sees one origin.

Why: I went with sessions instead of JWT because I followed Max's Node.js course and I wanted to practice.
Alternatives: JWT in localStorage (this is exposed to CSRF a) 


## Security & privacy considerations
## Testing & deployment plan
## Risks, open questions, future improvements
