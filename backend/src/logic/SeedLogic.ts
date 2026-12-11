import fs from "fs";
import path from "path";
import dal_mysql from "../utils/dal_mysql";

const DATA_DIR = path.resolve(process.cwd(), "../DataBase");

// Pulls the INSERT statements out of a MySQL dump file in DataBase/
const insertsFrom = (file: string): string[] =>
  fs
    .readFileSync(path.join(DATA_DIR, file), "utf8")
    .split("\n")
    .filter((line) => line.startsWith("INSERT INTO"))
    .map((line) => line.trim().replace(/;$/, ""));

// On a brand-new database, load the sample vacations, demo accounts and follows,
// so a fresh deployment works right away. Does nothing if there are users already.
export const seedIfEmpty = async () => {
  const [{ count }] = await dal_mysql.execute("SELECT COUNT(*) AS count FROM users");
  if (Number(count) > 0) return false;

  for (const file of ["vacation_users.sql", "vacation_vacations.sql", "vacation_follows.sql"]) {
    for (const statement of insertsFrom(file)) {
      await dal_mysql.execute(statement);
    }
  }
  return true;
};
