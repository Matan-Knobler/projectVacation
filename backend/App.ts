import dotenv from "dotenv";
import tableLogic from "./src/logic/MysqlTableLogic";
import { seedIfEmpty } from "./src/logic/SeedLogic";
import { createApp } from "./src/app";

dotenv.config();

const REQUIRED_ENV = ["DB_HOST", "DB_PORT", "DB_DATABASE", "DB_USER", "JWT_SECRET"];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const PORT = process.env.PORT || 4000;

tableLogic
  .createTables()
  .then(async () => {
    console.log("Connected to database");
    if (await seedIfEmpty()) console.log("Loaded the sample data into the empty database");
    createApp().listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to the database", err);
    process.exit(1);
  });
