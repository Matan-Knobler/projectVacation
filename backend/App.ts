import dotenv from "dotenv";
import tableLogic from "./src/logic/MysqlTableLogic";
import { seedIfEmpty } from "./src/logic/SeedLogic";
import { ensureAdmin } from "./src/logic/AdminLogic";
import { runMigrations } from "./src/logic/MigrationLogic";
import { createApp } from "./src/app";

dotenv.config();

const REQUIRED_ENV = [
  "DB_HOST",
  "DB_PORT",
  "DB_DATABASE",
  "DB_USER",
  "JWT_SECRET",
  // The site's only admin account (kept in the hosting settings, never in the code)
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.ADMIN_PASSWORD!.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters");
  process.exit(1);
}

const PORT = process.env.PORT || 4000;

tableLogic
  .createTables()
  .then(async () => {
    console.log("Connected to database");
    if (await seedIfEmpty()) console.log("Loaded the sample data into the empty database");
    await runMigrations(); // before ensureAdmin, which looks for a lowercase email
    const demoted = await ensureAdmin(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
    console.log(`Admin account is ready${demoted ? ` (removed admin rights from ${demoted} other user(s))` : ""}`);
    createApp().listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to the database", err);
    process.exit(1);
  });
