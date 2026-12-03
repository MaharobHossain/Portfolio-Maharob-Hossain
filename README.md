# Maharob Hossain — Full-Stack Developer Portfolio & Custom CMS

A production-ready personal developer portfolio and custom CMS built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion** on the frontend and **Django, Django REST Framework, Simple JWT (HttpOnly cookies), Pillow, Cloudinary, and PostgreSQL** on the backend.

---

## Project Structure

```text
.
├── backend/
│   ├── accounts/       # Custom User model, HttpOnly Cookie JWT auth, admin stats, create_admin command
│   ├── chat/           # Built-in Django AI chat assistant, session persistence & admin manual reply
│   ├── config/         # Django settings, root URLs, pagination
│   ├── contact/        # Public inquiry submission (DB + email dispatch) & admin message inbox
│   ├── projects/       # Projects & gallery images CRUD + seed_portfolio command
│   ├── services/       # Dynamic portfolio services CRUD
│   ├── testimonials/   # Dynamic client testimonials CRUD
│   ├── uploads/        # Pillow-validated image uploads (Cloudinary + local dev fallback)
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/         # Favicon, robots.txt, sitemap.xml, static profile fallback
│   ├── src/
│   │   ├── admin/      # Protected CMS pages (/access-login2727, dashboard, projects, services, testimonials, messages, chats, cv)
│   │   ├── assets/     # Developer portrait asset
│   │   ├── components/ # Header, Footer, ProjectCard, Modals, ProtectedRoute, UI primitives
│   │   ├── context/    # AuthContext
│   │   ├── hooks/      # useDocumentTitle, usePortfolioData
│   │   ├── layouts/    # PublicLayout, AdminLayout
│   │   ├── pages/      # HomePage, ProjectsPage, NotFoundPage
│   │   ├── routes/     # AppRouter
│   │   ├── sections/   # Hero, About, Skills, Experience, Education, Projects, Services, Testimonials, Contact
│   │   ├── services/   # Axios client with CSRF + auto-refresh & typed API modules
│   │   ├── styles/     # Tailwind CSS + Jersey 20 / Plus Jakarta Sans typography
│   │   ├── types/      # TypeScript interfaces
│   │   └── utils/      # Shared helpers
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** 20+ & **npm** 10+
- **Python** 3.11+
- **PostgreSQL** 15+

---

## Backend Setup (Django + PostgreSQL)

1. **Create and activate a virtual environment:**

   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Create a PostgreSQL database and user:**

   ```sql
   CREATE USER maharob WITH PASSWORD 'your_strong_password';
   CREATE DATABASE maharob_portfolio OWNER maharob;
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `backend/.env`:
   - `SECRET_KEY`: Generate a strong secret key (`python -c "import secrets; print(secrets.token_urlsafe(50))"`).
   - `DEBUG`: `True` for local development, `False` in production.
   - `DATABASE_URL`: `postgresql://maharob:your_strong_password@127.0.0.1:5432/maharob_portfolio`
   - `CORS_ALLOWED_ORIGINS` & `CSRF_TRUSTED_ORIGINS`: Include your frontend URL (`http://localhost:5173` locally).
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional locally (falls back to local `backend/media/uploads/`), recommended for production image hosting.

4. **Run migrations & seed initial Projects and Services:**

   ```bash
   python manage.py migrate
   python manage.py seed_portfolio
   ```

5. **Create an Admin Account securely:**

   ```bash
   python manage.py create_admin --email devmaharob@gmail.com --name "Maharob Hossain"
   ```

   You will be prompted securely for a password (minimum 8 characters).

6. **Run backend tests:**

   ```bash
   python manage.py test accounts
   ```

7. **Start the Django development server:**

   ```bash
   python manage.py runserver 127.0.0.1:8000
   ```

---

## Frontend Setup (React + TypeScript + Vite)

1. **Install dependencies:**

   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Set `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1` (or `http://localhost:8000/api/v1` matching the browser origin host so cookies stay same-site).

3. **Run the development server:**

   ```bash
   npm run dev
   ```

4. **Type-check and build for production:**

   ```bash
   npm run build
   ```

---

## Key API Endpoints (`/api/v1/`)

| Area | Endpoint | Access |
| --- | --- | --- |
| Auth | `GET /auth/csrf/` | Public |
| Auth | `POST /auth/login/`, `POST /auth/refresh/`, `POST /auth/logout/` | Public (HttpOnly Cookie JWT) |
| Auth | `GET /auth/me/`, `GET /admin/stats/` | Admin Only |
| Projects | `GET /projects/`, `GET /projects/<slug_or_id>/` | Public (published only) / Admin (`?all=true`) |
| Projects | `POST /projects/`, `PUT /projects/<id>/`, `DELETE /projects/<id>/` | Admin Only |
| Services | `GET /services/`, `GET /services/<slug_or_id>/` | Public (published only) / Admin (`?all=true`) |
| Services | `POST /services/`, `PUT /services/<id>/`, `DELETE /services/<id>/` | Admin Only |
| Testimonials | `GET /testimonials/` | Public (published only) / Admin (`?all=true`) |
| Testimonials | `POST /testimonials/`, `PUT /testimonials/<id>/`, `DELETE /testimonials/<id>/` | Admin Only |
| Contact | `POST /contact/` | Public (saves to DB & sends email) |
| Contact | `GET /contact/`, `PATCH /contact/<id>/`, `DELETE /contact/<id>/` | Admin Only |
| AI Chat | `POST /chat/sessions/`, `GET /chat/sessions/<uuid>/`, `POST /chat/sessions/<uuid>/messages/` | Public (instant Django AI reply) |
| AI Chat | `GET /chat/admin/sessions/`, `POST /chat/admin/sessions/<uuid>/reply/` | Admin Only (manual reply & inbox) |
| Uploads | `POST /uploads/image/` | Admin Only (Pillow verified + Cloudinary/local) |

---

## Deployment Checklist

1. Set `DEBUG=False`, a unique `SECRET_KEY`, `ALLOWED_HOSTS`, `DATABASE_URL` (PostgreSQL), `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS`.
2. Set `JWT_COOKIE_SECURE=True`. If frontend and backend are on different domains, set `JWT_COOKIE_SAMESITE=None` and serve both over HTTPS.
3. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for persistent image storage.
4. Run `python manage.py collectstatic --noinput` and serve Django with Gunicorn:
   ```bash
   gunicorn config.wsgi:application --bind 0.0.0.0:8000
   ```
5. Deploy the `frontend/dist` build to Vercel, Netlify, or Cloudflare Pages with `VITE_API_BASE_URL` pointing to your live Django API.
