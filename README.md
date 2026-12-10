# Express.js-mini-project
Express.js REST API System with Authentication

## Postman

Import [`postman/Express.js-mini-project.postman_collection.json`](./postman/Express.js-mini-project.postman_collection.json) into Postman. The collection defaults `baseUrl` to `http://localhost:3000`; update it in the collection variables if the server uses another address.

Register or log in first. Postman stores the login token cookie and sends it with subsequent requests. User and employer requests require a logged-in account of the matching role, and the `userId` or `employerId` variable must match that account.


## Running with Docker

```bash
cp .env.example .env        # then set POSTGRES_PASSWORD and JWT_SECRET
docker compose up --build
```

- `postgres` starts first; the first time its volume is created it loads `database/platform.sql` (tables + sample data).
  To reset the database: `docker compose down -v`.
- `api` waits for the database healthcheck, then listens on `http://localhost:3000` (`API_PORT` in `.env`).
- Uploaded CV files are kept in the `cv-uploads` volume.
- Health check: `GET /health`.

For local development without Docker: start only the database (`docker compose up postgres`), keep `POSTGRES_HOST=localhost`, then `npm install && npm run dev`.

## Environment variables

See `.env.example`: `POSTGRES_*` (database), `PORT`, `API_PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `UPLOAD_DIR`, `MAX_FILE_SIZE_MB`.
Never commit `.env`.

## Applications & CVs API

All routes require login (JWT in the HttpOnly `token` cookie). Users see only their own data; employers see applications and CVs for jobs of companies they own. Anything else returns `404`.

| Method | Endpoint | Who | Description |
|---|---|---|---|
| POST | `/api/applications` | user | Apply to an active job (`{ "job_id", "cv"? }`) |
| GET | `/api/applications` | user, employer | List (paginated) |
| GET | `/api/applications/:id` | user, employer | Get one |
| PUT | `/api/applications/:id` | user: `cv` (while Pending) / employer: `status` | Update |
| DELETE | `/api/applications/:id` | user | Withdraw (also deletes its CVs) |
| POST | `/api/cvs` | user | Upload CV (`multipart/form-data`: `file` + `application_id`, PDF/DOC/DOCX, max 5 MB) |
| GET | `/api/cvs` | user, employer | List (paginated) |
| GET | `/api/cvs/:id` | user, employer | Get one |
| GET | `/api/cvs/:id/download` | user, employer | Download the file |
| PUT | `/api/cvs/:id` | user | Rename and/or replace the file |
| DELETE | `/api/cvs/:id` | user | Delete |

**Pagination:** `GET /api/applications?page=1&limit=10` returns
`{ "data": [...], "pagination": { "total", "page", "limit", "totalPages" } }`.
Filters: `status`, `job_id`, `sortBy` (`date|status|id`), `order` (`asc|desc`). CVs: `application_id`, `search`, `sortBy` (`uploaded_at|file_name|id`).

**Errors** always look like:

```json
{ "success": false, "message": "Validation error", "code": "VALIDATION_ERROR", "details": [{ "field": "job_id", "message": "..." }] }
```

Handled centrally in `src/middleware/error_middleware.ts`: validation (400), invalid JSON (400), invalid/expired token (401), forbidden (403), not found (404), conflicts and database constraint errors (409), oversized upload (413), unexpected errors (500).

Postman: import `postman/Applications-and-CVs.postman_collection.json` and run the folders in order (select a PDF in *CVs > Upload CV* first).
