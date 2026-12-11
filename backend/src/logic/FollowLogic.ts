import dal_mysql from "../utils/dal_mysql";

export const addFollower = async (userId: number, vacationId: number) => {
  const sql = `INSERT IGNORE INTO follows (userId, vacationId) VALUES (?, ?)`;
  return await dal_mysql.execute(sql, [userId, vacationId]);
};

export const removeFollower = async (userId: number, vacationId: number) => {
  const sql = `DELETE FROM follows WHERE userId = ? AND vacationId = ?`;
  return await dal_mysql.execute(sql, [userId, vacationId]);
};
