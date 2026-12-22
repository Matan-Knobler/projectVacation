import bcrypt from "bcrypt";
import dal_mysql from "../utils/dal_mysql";
import { getUserByEmail } from "./UserLogic";

// Makes sure the site has exactly one admin: the one set in the
// ADMIN_EMAIL / ADMIN_PASSWORD environment variables.
// Runs on every server start, so changing the password in the hosting
// settings (and restarting) is enough to change the admin's password.
export const ensureAdmin = async (adminEmail: string, password: string) => {
  const email = adminEmail.trim().toLowerCase(); // like every other email in the table
  const hashedPassword = await bcrypt.hash(password, 10);

  const existing = await getUserByEmail(email);
  if (existing) {
    // The admin already exists: update the password and make sure it is an admin
    await dal_mysql.execute(
      "UPDATE users SET password = ?, level = 1 WHERE email = ?",
      [hashedPassword, email]
    );
  } else {
    await dal_mysql.execute(
      `INSERT INTO users (firstName, lastName, email, password, level)
      VALUES (?, ?, ?, ?, 1)`,
      ["Site", "Admin", email, hashedPassword]
    );
  }

  // Anyone else who is still an admin (for example the old demo admin
  // from the sample data) becomes a regular user.
  const result = await dal_mysql.execute(
    "UPDATE users SET level = 0 WHERE level = 1 AND email <> ?",
    [email]
  );
  return Number(result?.affectedRows ?? 0);
};
