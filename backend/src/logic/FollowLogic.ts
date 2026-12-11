import dal_mysql from "../utils/dal_mysql";

export const addFollower = async (userId: number, vacationId: number) => {
  const sql = `INSERT IGNORE INTO follows (userId, vacationId) VALUES (?, ?)`;
  return await dal_mysql.execute(sql, [userId, vacationId]);
};

// remove follow from vacation
export const removeFollower = async (userId: number, vacationId: number) => {
  const sql = `DELETE FROM follows WHERE userId = ? AND vacationId = ?`;
  return await dal_mysql.execute(sql, [userId, vacationId]);
};

// get all followers
export const getAllFollowers = async (): Promise<[]> => {
  const sql = `SELECT userId, vacationId FROM follows`;
  return await dal_mysql.execute(sql);
};
