# Job Application Tracker

A full stack web app to track job applications.

## Features
- Sign up and login with JWT
- Add and delete job applications
- Update application status (Applied, Interview, Offer, Rejected)
- Status count cards
- Search by company or role

## Tech Stack
- Backend: Python, Django
- Frontend: React, Tailwind CSS

## Run Locally (Windows)

Backend:
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Frontend (in a second terminal):
```
cd frontend
npm install
npm run dev
```