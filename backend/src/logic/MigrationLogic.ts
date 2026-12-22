import fs from "fs";
import path from "path";
import dal_mysql from "../utils/dal_mysql";

// One-time changes to data that is already in the database. The server runs the
// new ones when it starts, in this order, and remembers them in the migrations
// table. If one fails the server doesn't start, and the version that was running
// before stays up. Each one must be safe to run twice, in case two servers start together.

const updateSampleDescriptions = async () => {
  const file = path.resolve(process.cwd(), "../DataBase/update_descriptions.sql");
  const updates = fs.readFileSync(file, "utf8").split("\n").filter((line) => line.startsWith("UPDATE"));
  let changed = 0;
  for (const update of updates) {
    const result = await dal_mysql.execute(update.trim().replace(/;$/, ""));
    changed += Number(result.affectedRows);
  }
  return `${changed} descriptions replaced`;
};

// Emails used to be saved the way they were typed. Now every lookup is in lowercase.
const lowercaseEmails = async () => {
  const users: { id: number; email: string }[] = await dal_mysql.execute("SELECT id, email FROM users");
  const taken = new Map<string, number>();
  users.forEach(({ email }) => taken.set(email.toLowerCase(), (taken.get(email.toLowerCase()) ?? 0) + 1));

  let changed = 0;
  let skipped = 0;
  for (const { id, email } of users) {
    const lower = email.toLowerCase();
    if (email === lower) continue;
    // Two accounts with the same email: which one to keep is not for the code to decide
    if (taken.get(lower)! > 1) {
      skipped++;
      continue;
    }
    await dal_mysql.execute("UPDATE users SET email = ? WHERE id = ?", [lower, id]);
    changed++;
  }
  return `${changed} emails changed to lowercase, ${skipped} skipped (same email on two accounts)`;
};

const MIGRATIONS: { name: string; run: () => Promise<string> }[] = [
  { name: "2026-12-22-sample-descriptions", run: updateSampleDescriptions },
  { name: "2026-12-22-lowercase-emails", run: lowercaseEmails },
];

export const runMigrations = async () => {
  await dal_mysql.execute(`CREATE TABLE IF NOT EXISTS migrations
      (name VARCHAR(100) NOT NULL,
      appliedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(name));`);
  const rows: { name: string }[] = await dal_mysql.execute("SELECT name FROM migrations");
  const done = new Set(rows.map((row) => row.name));

  for (const { name, run } of MIGRATIONS) {
    if (done.has(name)) continue;
    const summary = await run(); // counts only, never the emails themselves
    await dal_mysql.execute("INSERT IGNORE INTO migrations (name) VALUES (?)", [name]);
    console.log(`Migration ${name}: ${summary}`);
  }
};
