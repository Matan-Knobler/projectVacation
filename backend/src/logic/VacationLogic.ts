import { Vacation } from "../models/Vacation";
import dal_mysql from "../utils/dal_mysql";

export const addVacation = async (newVacation: Vacation) => {
  const sql = `INSERT INTO vacations
      (destination, description, destinationHe, descriptionHe, image, startDate, endDate, price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  return await dal_mysql.execute(sql, [
    newVacation.destination,
    newVacation.description,
    newVacation.destinationHe ?? null,
    newVacation.descriptionHe ?? null,
    newVacation.image,
    newVacation.startDate,
    newVacation.endDate,
    newVacation.price,
  ]);
};

export const updateVacation = async (id: number, vacation: Vacation) => {
  const sql = `UPDATE vacations
      SET destination = ?, description = ?, destinationHe = ?, descriptionHe = ?, image = ?, startDate = ?, endDate = ?, price = ?
      WHERE id = ?`;
  await dal_mysql.execute(sql, [
    vacation.destination,
    vacation.description,
    vacation.destinationHe ?? null,
    vacation.descriptionHe ?? null,
    vacation.image,
    vacation.startDate,
    vacation.endDate,
    vacation.price,
    id,
  ]);
};

// All vacations, each with its number of followers and whether this user follows it.
// One query instead of sending every follow row to the browser.
export const getAllVacations = async (userId: number) => {
  const sql = `
    SELECT v.*,
      COUNT(f.userId) AS followersCount,
      COALESCE(MAX(f.userId = ?), 0) AS isFollowing
    FROM vacations v
    LEFT JOIN follows f ON f.vacationId = v.id
    GROUP BY v.id
    ORDER BY v.startDate`;
  const rows = await dal_mysql.execute(sql, [userId]);
  return rows.map((row: any) => ({
    ...row,
    followersCount: Number(row.followersCount),
    isFollowing: Boolean(Number(row.isFollowing)),
  }));
};

export const getFollowersCount = async (vacationId: number): Promise<number> => {
  const sql = `SELECT COUNT(*) AS count FROM follows WHERE vacationId = ?`;
  const result = await dal_mysql.execute(sql, [vacationId]);
  return Number(result[0].count);
};

export const deleteVacation = async (id: number): Promise<boolean> => {
  const sql = `DELETE FROM vacations WHERE id = ?`;
  const result = await dal_mysql.execute(sql, [id]);
  return result.affectedRows > 0;
};

export const getVacationByTrip = async (destination: string, startDate: string) => {
  const sql = `SELECT * FROM vacations WHERE destination = ? AND startDate = ?`;
  return await dal_mysql.execute(sql, [destination, startDate]);
};

export const getVacationById = async (id: number): Promise<Vacation | undefined> => {
  const sql = `SELECT * FROM vacations WHERE id = ?`;
  const result = await dal_mysql.execute(sql, [id]);
  return result[0];
};
