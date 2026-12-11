# Vacations Website

A fullstack web app for browsing and following vacation deals, built as the final project of the John Bryce Fullstack Developer course.

## Features

- User registration and login with JWT authentication and bcrypt password hashing
- Users can browse vacations, filter them (following, happening now, upcoming) and follow or unfollow the ones they like
- Admin can add, edit and delete vacations, with drag-and-drop image upload and a live preview of the card
- Followers page for the admin: summary, bar chart with an average line and tooltips, table view and CSV export

## Tech stack

- **Frontend:** React, TypeScript, Redux Toolkit, React Hook Form, Axios (the chart is plain HTML/CSS, no chart library)
- **Backend:** Node.js, Express, TypeScript, JWT, bcrypt, Multer
- **Database:** MySQL

## Security

- All SQL queries are parameterized (`?` placeholders), so user input can't change a query
- Admin-only routes are checked on the server (`verifyAdmin` middleware), not only hidden in the UI
- The user id for follow / unfollow comes from the verified token, not from the URL
- Tokens expire after one day; an expired token logs the user out
- Login and register are rate limited (20 attempts per 15 minutes)
- Users only see follower counts, not which user follows which vacation
- Login gives the same answer for an unknown email and a wrong password
- Image uploads are limited to JPEG / PNG / WebP up to 5MB

## Project structure

```
frontend/   React app
backend/    Express REST API (routes → controllers → logic → MySQL)
DataBase/   MySQL table definitions and sample vacations
```

## API

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Create a user |
| POST | `/auth/login` | public | Log in, returns user + JWT |
| GET | `/vacations` | user | List all vacations, each with `followersCount` and `isFollowing` |
| POST | `/vacations` | admin | Add a vacation (multipart, with `image`) |
| PUT | `/vacations/:id` | admin | Edit a vacation (new `image` is optional) |
| DELETE | `/vacations/:id` | admin | Delete a vacation, its image and its follows |
| POST | `/follows/:vacationId` | user | Follow a vacation, returns the new count |
| DELETE | `/follows/:vacationId` | user | Unfollow a vacation, returns the new count |

## Running locally

1. Create a MySQL database (for example `vacation`) and import the files in `DataBase/` in this order: `vacation_users.sql`, `vacation_vacations.sql`, `vacation_follows.sql`.
2. In `backend/`, copy `.env.example` to `.env` and fill in your own values (database details and a long random `JWT_SECRET`).
3. Start the backend (runs on port 4000):
   ```
   cd backend
   npm install
   npm start
   ```
4. Start the frontend (runs on port 3000):
   ```
   cd frontend
   npm install
   npm start
   ```
5. Register a user in the app. To make it an admin, set its `level` to `1` in the `users` table and log in again.
