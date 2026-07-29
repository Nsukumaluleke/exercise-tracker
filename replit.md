# Exercise Tracker

A REST API built with Node.js + Express, implementing the [freeCodeCamp Exercise Tracker](https://www.freecodecamp.org/learn/apis-and-microservices/apis-and-microservices-projects/exercise-tracker) project spec.

## How to run

The app starts automatically via the **Start application** workflow (`node index.js`), listening on port 5000.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/users` | Create a new user. Body: `username`. Returns `{ username, _id }`. |
| `GET` | `/api/users` | List all users. Returns an array of `{ username, _id }`. |
| `POST` | `/api/users/:_id/exercises` | Add an exercise. Body: `description`, `duration`, `date` (optional, yyyy-mm-dd). Returns user + exercise fields. |
| `GET` | `/api/users/:_id/logs` | Get a user's exercise log. Optional query params: `from`, `to` (yyyy-mm-dd), `limit` (number). Returns `{ _id, username, count, log }`. |

## Data storage

Uses in-memory storage (plain JS objects). Data resets on server restart. To persist data across restarts, a database (e.g. MongoDB or PostgreSQL) would need to be added.

## User preferences
