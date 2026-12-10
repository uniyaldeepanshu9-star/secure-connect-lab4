# Lab 4 – Secure Connect & Communication Platform

## Run
1. Start MongoDB locally (or put an Atlas URI in `.env`).
2. `npm install`
3. Edit `.env` (set a real `JWT_SECRET`).
4. `npm start` → `[server] listening on http://localhost:5000`

## Folder structure
```
server.js                 app + HTTP + Socket.IO bootstrap
src/config/db.js          MongoDB connection
src/models/               User, Note schemas
src/middleware/auth.js    verifyToken (JWT) + authorize (RBAC)
src/routes/auth.js        signup / login (bcrypt + JWT)
src/routes/notes.js       protected CRUD notes
src/routes/admin.js       admin-only route (RBAC)
src/events/               EventEmitter + listeners
src/socket/chat.js        JWT-secured real-time chat with rooms
public/index.html         minimal chat client
```

## API (Postman)
| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | /api/auth/signup | – | `{ username, email, password }` |
| POST | /api/auth/login | – | `{ email, password }` → `{ token }` |
| GET | /api/profile | Bearer | – |
| GET | /api/notes | Bearer | – |
| GET | /api/notes/:id | Bearer | – |
| POST | /api/notes | Bearer | `{ title, content }` |
| PUT | /api/notes/:id | Bearer | `{ title?, content? }` |
| DELETE | /api/notes/:id | Bearer | – |
| GET | /api/admin/users | Bearer (admin) | – |

Send the token as header `Authorization: Bearer <token>`.
Without it the notes API returns `403 {"message":"No token provided"}`.

## Chat test
Open http://localhost:5000 in two browser tabs, log in as two different users,
and chat. The server console shows:
```
User connected: sK92_xT31Qp (aditi)
sK92_xT31Qp joined room general
[general] aditi: Hey team, backend is ready
```

## Admin role
Any email listed in `ADMIN_EMAILS` gets role `admin` at signup.
Admins can see/edit all notes and call `/api/admin/users`.
