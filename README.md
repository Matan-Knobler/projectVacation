# Vacations Website

A fullstack web app for browsing and following vacation deals, built as the final project of the John Bryce Fullstack Developer course.

## Features

- User registration and login with JWT authentication and bcrypt password hashing
- Users can browse vacations, filter them (favorites, in progress, not started) and follow or unfollow the ones they like
- Admin can add, edit and delete vacations, including image upload
- Chart of how many followers each vacation has (Chart.js), with CSV export

## Tech stack

- **Frontend:** React, TypeScript, Redux Toolkit, React Hook Form, Axios, Chart.js
- **Backend:** Node.js, Express, TypeScript, JWT, bcrypt, Multer
- **Database:** MySQL

## Security

- All SQL queries are parameterized (`?` placeholders), so user input can't change a query
- Admin-only routes are checked on the server (`verifyAdmin` middleware), not only hidden in the UI
- The user id for follow / unfollow comes from the verified token, not from the URL
- Tokens expire after one day; an expired token logs the user out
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
| GET | `/vacations` | user | List all vacations |
| POST | `/vacations` | admin | Add a vacation (multipart, with `image`) |
| PUT | `/vacations/:id` | admin | Edit a vacation (new `image` is optional) |
| DELETE | `/vacations/:id` | admin | Delete a vacation, its image and its follows |
| GET | `/follows` | user | List all follows |
| POST | `/follows/:vacationId` | user | Follow a vacation |
| DELETE | `/follows/:vacationId` | user | Unfollow a vacation |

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
