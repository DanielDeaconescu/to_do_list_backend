# TOD

TOD is a to do applications that allows users to sign up, log in, create and edit tasks and also displays info about their progress (completed tasks).

## Usage

Access the link: 

[https://to-do-list-frontend-nu-two.vercel.app/](https://to-do-list-frontend-nu-two.vercel.app/)

Please note that the app might open with a blank screen, which just means that the backend is being activated, which can take up to 50 seconds.

## Context & goals (what problem, who uses it) + non-goals
TOD is a simple to do list application with the purpose of helping its users be more productive by allowing them to create tasks with names, descriptions and due dates and also allowing them to see their progress in order to see how far they've come. 

It is a simple CRUD application that I built as an exercise after finishing Max Schwartzmuller's backend course. 

## Requirements
### Functional
- A user can register and log in.
- A user can create, edit, delete and mark a task as completed.
- Tasks can be grouped into categories.
- A user can see the completed tasks for each day in a calendar.
- A user can edit their username, email address and profile picture.

### Non-functional
- Every task request is checked against the logged-in user, so users can't read or modify others' tasks.
- Passwords are hashed.
- Input validation on the server (for email and password).
- Upload limits (JPEG and PNG images only, max size of [unset]).
- Expected data volume (I didn't think about this, but maybe you can suggest a testable amount if you think it's important, otherwise don't)
- What personal data is stored (name, email, passwoord, profile pic)

## Architecture overview (client, API, database; one diagram)
![alt text](image.png)
The user logs in, the server creates a session and sets a cookie (with express-session) and from that point on each request to the server contains that cookie. The API reads the user from the session (where I set it during the login) and every query in the "tasks" collection is filtered by that user's ID.

## Data model (collections/tables and relations; one diagram)
## API design (main endpoints, auth, error format)
## Key decisions & alternatives (why sessions, why Mongo or Postgres, why this structure)
## Security & privacy considerations
## Testing & deployment plan
## Risks, open questions, future improvements
