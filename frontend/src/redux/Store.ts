import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { authReducer } from "./AuthReducer";
import { vacationReducer } from "./VacationReducer";

// Only the login is saved in localStorage. Vacations are always loaded fresh
// from the server, so they can't go stale.
const persistedAuthReducer = persistReducer({ key: "auth", storage }, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    vacation: vacationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
