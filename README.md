# Quiz Builder (Full-Stack Assessment)

A simple full-stack Quiz Builder app where you can:
- Create quizzes with multiple question types
- View all quizzes in a dashboard
- View a single quiz in detail
- Delete quizzes

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- SQLite

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

---

## Project Structure

quiz-builder/
├── backend/
├── frontend/
└── README.md

---

## Backend Setup

### 1) Install dependencies
```bash
cd backend
npm install

2) Create .env

Create a file: backend/.env

Example:

DATABASE_URL="file:./dev.db"
PORT=3001

3) Run migrations

npx prisma migrate dev --name init

4) Generate Prisma client

npx prisma generate

5) Start backend

npm run dev

Backend will run at:
	•	http://localhost:3001

Health check:
	•	http://localhost:3001/health

⸻

Frontend Setup

1) Install dependencies

cd frontend
npm install

2) Create .env.local

Create a file: frontend/.env.local

Example:

NEXT_PUBLIC_API_URL=http://localhost:3001

3) Start frontend

npm run dev

Frontend will run at:
	•	http://localhost:3000

⸻

API Endpoints

Create quiz

POST /quizzes

Example body:

{
  "title": "My quiz",
  "questions": [
    { "type": "boolean", "text": "Is JS single-threaded?" },
    { "type": "input", "text": "What is your name?" },
    { "type": "checkbox", "text": "Pick fruits", "options": ["Apple", "Banana"] }
  ]
}

Get all quizzes

GET /quizzes

Get quiz by id

GET /quizzes/:id

Delete quiz

DELETE /quizzes/:id

⸻

Notes
	•	This project is a quiz builder (not a quiz solving system).
	•	Quiz detail page shows questions in read-only mode.

---

## Screenshots

### Quizzes list
![Quizzes list](screenshots/quizzes.png)

### Create quiz
![Create quiz](screenshots/create.png)

### Quiz detail
![Quiz detail](screenshots/detail.png)