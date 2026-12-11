import { Vacation } from "../models/Vacation";
import dal_mysql from "../utils/dal_mysql";

export const addVacation = async (newVacation: Vacation) => {
  const sql = `INSERT INTO vacations
      (destination, description, image, startDate, endDate, price)
      VALUES (?, ?, ?, ?, ?, ?)`;
  return await dal_mysql.execute(sql, [
    newVacation.destination,
    newVacation.description,
    newVacation.image,
    newVacation.startDate,
    newVacation.endDate,
    newVacation.price,
  ]);
};

export const updateVacation = async (id: number, vacation: Vacation) => {
  const sql = `UPDATE vacations
      SET destination = ?, description = ?, image = ?, startDate = ?, endDate = ?, price = ?
      WHERE id = ?`;
  await dal_mysql.execute(sql, [
    vacation.destination,
    vacation.description,
    vacation.image,
    vacation.startDate,
    vacation.endDate,
    vacation.price,
    id,
  ]);
};

export const getAllVacations = async () => {
  const sql = `SELECT * FROM vacations`;
  return await dal_mysql.execute(sql);
};

export const deleteVacation = async (id: number): Promise<boolean> => {
  const sql = `DELETE FROM vacations WHERE id = ?`;
  const result = await dal_mysql.execute(sql, [id]);
  return result.affectedRows > 0;
};

export const getVacationByDestination = async (destination: string) => {
  const sql = `SELECT * FROM vacations WHERE destination = ?`;
  return await dal_mysql.execute(sql, [destination]);
};

export const getVacationById = async (id: number): Promise<Vacation | undefined> => {
  const sql = `SELECT * FROM vacations WHERE id = ?`;
  const result = await dal_mysql.execute(sql, [id]);
  return result[0];
};
