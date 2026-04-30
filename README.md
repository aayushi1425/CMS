# CivicFix 311

**CivicFix 311** is a full-stack civic complaint portal: citizens report issues (location, photos), track status, and upvote problems; field officers and department heads manage cases; admins approve staff signups and oversee users and analytics.

**Technical reference (API behavior, stack, file layout):** [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## Prerequisites

- **Python** 3.12 (recommended; aligns with `backend/Dockerfile` and Django 6)
- **Node.js** 18+ and npm
- **PostgreSQL** — database name, user, and password must match `backend/.env`

---

## Quick start (local development)

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux: source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` if your PostgreSQL credentials differ from the defaults.

```bash
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

- **REST API:** http://localhost:8000/api/
- **Django admin:** http://localhost:8000/admin/ (create a superuser with `python manage.py createsuperuser`)
- **Uploaded media:** `/media/` when `DEBUG=True`

`seed_demo` creates **departments** and **complaint categories** — required before filing complaints with valid `category_id`.

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```bash
copy .env.example .env
```

```bash
npm start
```

Open **http://localhost:3000**.

---

## Docker

From the `civicfix` directory:

```bash
docker compose up --build
# or detached
docker compose up -d
docker compose exec backend python manage.py seed_demo
docker compose exec backend python manage.py createsuperuser
docker compose logs -f
docker compose down
```

- **Frontend:** http://localhost:3000  
- **API:** http://localhost:8000/api/  
- **Django admin:** http://localhost:8000/admin/  

The optional `nginx` Compose service (`--profile production`) expects an `nginx/` config directory at the repo root. If that folder is missing, use only `db`, `backend`, and `frontend` services.
Backend container startup now runs migrations and `collectstatic` automatically, which prevents Django admin CSS/static regressions in containerized production-like runs.

---

## Production (summary)

1. Set `DJANGO_SETTINGS_MODULE=civicfix.settings_prod` and provide `SECRET_KEY`, `ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS` (see `backend/.env.production.example`).
2. Run `python manage.py collectstatic --noinput` before or during deploy (WhiteNoise serves `/static/` when finders are disabled in production).
3. Configure real SMTP instead of the console email backend.

Details are folded into **Troubleshooting** below and [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Project layout

```
civicfix/
├── README.md                 # This file — setup and overview
├── ARCHITECTURE.md           # As-built API, stack, and conventions
├── docker-compose.yml
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── civicfix/             # settings, urls, wsgi, asgi
│   ├── users/                # auth, profiles, JWT, approvals
│   ├── complaints/           # complaints, categories, departments, upvotes
│   ├── notifications/
│   ├── analytics/
│   └── media/                # runtime uploads (created automatically)
└── frontend/
    ├── public/index.html
    ├── package.json
    ├── tailwind.config.js
    └── src/                    # React app (App.jsx, pages, api.js, …)
```

---

## Roles and accounts

- **Self-registration** can create **citizen**, **field officer**, or **department head** (officers/heads need admin approval before login).
- **Admin** accounts are created via **`createsuperuser`** and assigning the `admin` role in Django admin (not via public registration).

---

## Troubleshooting

| Issue | What to try |
|--------|-------------|
| **401 / login loops** | Clear site data or `localStorage`; ensure API URL matches (`REACT_APP_API_URL`) and backend is on port 8000. |
| **400 on complaint create** | Run `seed_demo`; request body must use **`category_id`**, not a free-text category name. |
| **Database errors** | Confirm PostgreSQL is running and `.env` matches your server. |
| **Django admin looks unstyled** | Confirm `/static/admin/css/base.css` returns 200. In Docker, startup runs `collectstatic` automatically. For non-Docker production, run `python manage.py collectstatic --noinput` and ensure WhiteNoise is active with `DJANGO_SETTINGS_MODULE=civicfix.settings_prod`. |

---

## License / docs

Only **README.md** and **ARCHITECTURE.md** are maintained as project documentation. Update both when you change stack or behavior.
