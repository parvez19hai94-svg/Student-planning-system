# Student Command Center

A full-stack MVP student progress management system built with **Node.js + Express + MongoDB + vanilla HTML/CSS/JS**.

## Features
- Student CRUD management
- Dashboard with progress cards and +1 chapter action
- Time tracking via study logs
- Weekly hours + streak computation
- Leaderboard by total study hours and completion percentage
- Daily motivational quote
- Reminder endpoint for inactive students
- At-risk student highlighting (<50% completion)
- Chart.js summary on leaderboard

## Project Structure

```
/backend
  /controllers
  /models
  /routes
  server.js
/frontend
  index.html
  students.html
  leaderboard.html
  styles.css
  app.js
```

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017`).
3. Start the app:
   ```bash
   npm start
   ```
4. Open:
   - Dashboard: `http://localhost:4000/index.html`
   - Students: `http://localhost:4000/students.html`
   - Leaderboard: `http://localhost:4000/leaderboard.html`

## API Endpoints
- `POST /api/students`
- `GET /api/students`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`
- `PATCH /api/students/:id/increment`
- `POST /api/logs`
- `GET /api/logs/:studentId`
- `GET /api/leaderboard`
- `GET /api/reminders/inactive`

## Sample Data
Create a student via `POST /api/students`:

```json
{
  "name": "Ava Carter",
  "subjects": ["Math", "Physics"],
  "totalChapters": 20,
  "completedChapters": 8
}
```

Create a log via `POST /api/logs`:

```json
{
  "studentId": "<student-id>",
  "date": "2026-04-19",
  "subject": "Math",
  "hoursStudied": 2.5
}
```
