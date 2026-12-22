import mysql from "mysql2";
import { config as dotenvConfig } from "dotenv";
import { resolve } from "path";

dotenvConfig({ path: resolve(process.cwd(), ".env") });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: Number(process.env.DB_PORT),
  // Return DATE columns as "YYYY-MM-DD" strings, so timezones can't shift them by a day.
  dateStrings: true,
  // Cloud databases (like TiDB Cloud) only accept encrypted connections
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  multipleStatements: false,
  // TiDB Cloud drops a connection that was idle for about 5 minutes, and the next
  // query on it fails. Closing idle connections ourselves after a minute avoids that.
  maxIdle: 2,
  idleTimeout: 60_000,
  enableKeepAlive: true,
});

// Runs a parameterized query. Values are passed separately from the SQL
// (as "?" placeholders), so user input is never treated as SQL code.
const execute = (sql: string, params: unknown[] = []): Promise<any> => {
  return new Promise<any>((resolve, reject) => {
    pool.query(sql, params, (err, res) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(res);
    });
  });
};

// Closes all connections, so a test run can end
const close = () => pool.promise().end();

export default {
  execute,
  close,
};
