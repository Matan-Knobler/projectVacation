# Vacations Website – Frontend

React + TypeScript client for the Vacations website. See the [main README](../README.md) for the full project.

## Run

```
npm install
npm start
```

The app opens at http://localhost:3000 and talks to the backend at `http://localhost:4000`.
To use a different server address, copy `.env.example` to `.env` and change `REACT_APP_API_URL`.

## Structure

```
src/
  components/   VacationCard (+ TicketCard look), VacationList, VacationForm, FollowersChart, NavBar, AuthLayout
  pages/        Login, Register, Home, Page404
  redux/        Store and reducers (auth, vacations); only the login is persisted
  Hooks/        follow / unfollow API calls
  utils/        Axios instance (adds the login token, logs out on 401)
```
