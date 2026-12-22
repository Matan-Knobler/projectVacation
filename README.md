# Vacations Website

[![CI](https://github.com/Matan-Knobler/projectVacation/actions/workflows/ci.yml/badge.svg)](https://github.com/Matan-Knobler/projectVacation/actions/workflows/ci.yml)

A fullstack web app that turns a few days off into the longest possible break around the holidays in Israel, with sample vacations to browse and follow. Built as the final project of the John Bryce Fullstack Developer course.

**Live site: [vacation-days.onrender.com](https://vacation-days.onrender.com)**

![Choosing how many days off to use, and getting the longest break around the holidays](docs/planner.gif)

The holidays and the flight searches are real. The vacations and their prices are samples.

## How it runs

The site and the API run separately. The React app is a static site, so it opens right away. The API is a Node server on Render's free plan, which falls asleep after 15 quiet minutes, so the site wakes it up in the background and the planner works in the meantime. The data is in TiDB Cloud, a MySQL-compatible database.

Every pull request runs the tests in GitHub Actions, with a real MySQL database for the parts that need one. Merging to `main` deploys both the site and the API. The servers are described in one file, `render.yaml`, and `/health` shows which commit is live.

## Features

- Days-off planner: choose how many days off you have and get the longest breaks of the coming year, each with a Google Flights search from Tel Aviv. It runs in the browser, using its built-in Hebrew calendar, and the holidays are tested against [Hebcal](https://www.hebcal.com) for 2026–2045
- Hebrew (right to left) and English, and prices in shekels or dollars
- Every vacation shows how many days off work it costs; vacations that are over are hidden from travelers
- User registration and login with JWT authentication and bcrypt password hashing
- Anyone can browse the vacations without an account; liking one asks the visitor to log in or sign up
- Users can browse vacations, search by destination, sort them, filter them (following, happening now, upcoming), open the full details and follow or unfollow the ones they like
- Admin can add, edit and delete vacations, with drag-and-drop image upload and a live preview of the card
- Followers page for the admin: summary, bar chart with an average line and tooltips, table view and CSV export

## Tech stack

- **Frontend:** React, TypeScript, Redux Toolkit, React Hook Form, Axios (the chart is plain HTML/CSS, no chart library)
- **Backend:** Node.js, Express, TypeScript, JWT, bcrypt, Multer
- **Database:** MySQL

## Security

- All SQL queries are parameterized (`?` placeholders), so user input can't change a query
- Admin-only routes are checked on the server (`verifyAdmin` middleware), not only hidden in the UI. The admin level is read from the database on every admin request, so a demoted admin loses access right away
- Everything a visitor sends is checked against a zod schema (type, length, dates); bad input gets a 400 with a clear message
- The user id for follow / unfollow comes from the verified token, not from the URL
- Tokens expire after one day; an expired token logs the user out
- Login and register are rate limited (20 attempts per 15 minutes)
- Users only see follower counts, not which user follows which vacation
- Login gives the same answer, in the same time, for an unknown email and a wrong password
- Image uploads are limited to JPEG / PNG / WebP up to 5MB. With a `CLOUDINARY_URL` they are kept on [Cloudinary](https://cloudinary.com), because the free server's disk is erased on every deploy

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
| GET | `/health` | public | Server status and the commit that is running |
| GET | `/vacations` | public | List all vacations, each with `followersCount` and `isFollowing` (always `false` without a token) |
| POST | `/vacations` | admin | Add a vacation (multipart, with `image`) |
| PUT | `/vacations/:id` | admin | Edit a vacation (new `image` is optional) |
| DELETE | `/vacations/:id` | admin | Delete a vacation, its image and its follows |
| POST | `/follows/:vacationId` | user | Follow a vacation, returns the new count |
| DELETE | `/follows/:vacationId` | user | Unfollow a vacation, returns the new count |

## Demo accounts

The sample data in `DataBase/` includes a demo account for looking around:

| Role | Email | Password |
| --- | --- | --- |
| Traveler | `demo@vacations.dev` | `demo1234` |

There is no admin in the sample data. The server creates the only admin account on every start from the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables (set them in `backend/.env` locally, or in the hosting settings), and any other user that is an admin becomes a regular user.

## Tests

The backend has API tests (Jest + Supertest): authentication, admin-only routes, SQL injection, validation and follows. Most run without a database. The ones in `tests/database.test.ts` need a real, empty MySQL database (set the `DB_*` variables) and run only when `TEST_DB=1`. GitHub Actions runs all of them, plus the frontend build, on every pull request.

```
cd backend
npm test
```

The frontend tests (`npm test` in `frontend/`) cover the holidays, the planner and the vacation list.

## Running locally

1. Create a MySQL database (for example `vacation`) and import the files in `DataBase/` in this order: `vacation_users.sql`, `vacation_vacations.sql`, `vacation_follows.sql`.
2. In `backend/`, copy `.env.example` to `.env` and fill in your own values (database details and a long random `JWT_SECRET`).
3. Start the backend (runs on port 4000):
   ```
   cd backend
   npm install
   npm run dev
   ```
   On an empty database the server creates the tables and loads the sample data by itself, so step 1 is optional.
4. Start the frontend (runs on port 3000):
   ```
   cd frontend
   npm install
   npm start
   ```
5. Log in with the demo account above, or register a new user. To log in as the admin, use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you set in `backend/.env`.

## Deploying

The repository is ready for [Render](https://render.com) with a MySQL-compatible database such as [TiDB Cloud](https://tidbcloud.com):

1. Create a database and copy its host, port, user and password.
2. On Render choose **New → Blueprint** and pick this repository. Render reads `render.yaml`.
3. Fill in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`. `JWT_SECRET` is generated for you. Add `CLOUDINARY_URL` to keep uploaded photos (without it they are lost on the next deploy).

On first start the server creates the tables and loads the sample data. One-time changes to existing data are in `backend/src/logic/MigrationLogic.ts`: each runs once, on the first start after it was added.

To check which version is live, open `/health`: `commit` should match the latest commit on `main`.

## Credits

Sample vacation photos are from [Unsplash](https://unsplash.com) (Unsplash License) and load directly from Unsplash.
