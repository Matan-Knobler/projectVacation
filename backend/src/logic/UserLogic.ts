import { User } from "../models/User";
import dal_mysql from "../utils/dal_mysql";

export const userRegister = async (user: User) => {
  const sql = `INSERT INTO users (firstName, lastName, email, password, level)
  VALUES (?, ?, ?, ?, 0)`;
  await dal_mysql.execute(sql, [
    user.firstName,
    user.lastName,
    user.email,
    user.password,
  ]);
};

// The user's current level, or undefined if the user was deleted
export const getUserLevel = async (id: number): Promise<number | undefined> => {
  const result = await dal_mysql.execute("SELECT level FROM users WHERE id = ?", [id]);
  return result[0]?.level;
};

export const getUserByEmail = async (email: string): Promise<User | undefined> => {
  const sql = `SELECT * FROM users WHERE email = ?`;
  const result = await dal_mysql.execute(sql, [email]);
  return result[0];
};
