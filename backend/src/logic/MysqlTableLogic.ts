import dal_mysql from "../utils/dal_mysql";

const createUsersTable = () => {
  const sql = `CREATE TABLE IF NOT EXISTS users
      (id INT NOT NULL AUTO_INCREMENT,
      firstName VARCHAR(45) NOT NULL,
      lastName VARCHAR(45) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      level INT NOT NULL DEFAULT 0,
      PRIMARY KEY(id));`;
  return dal_mysql.execute(sql);
};

const createVacationsTable = () => {
  const sql = `CREATE TABLE IF NOT EXISTS vacations
      (id INT NOT NULL AUTO_INCREMENT,
      destination VARCHAR(45) NOT NULL,
      description VARCHAR(1000) NOT NULL,
      startDate DATE NOT NULL,
      endDate DATE NOT NULL,
      price INT NOT NULL,
      image VARCHAR(1000) NOT NULL,
      PRIMARY KEY(id));`;
  return dal_mysql.execute(sql);
};

// follows references users and vacations, so it must be created after them.
// ON DELETE CASCADE removes a vacation's follows automatically when it is deleted.
const createFollowsTable = () => {
  const sql = `CREATE TABLE IF NOT EXISTS follows
      (
      userId INT NOT NULL,
      vacationId INT NOT NULL,
      PRIMARY KEY (userId, vacationId),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vacationId) REFERENCES vacations(id) ON DELETE CASCADE
      );`;
  return dal_mysql.execute(sql);
};

const createTables = async () => {
  await createUsersTable();
  await createVacationsTable();
  await createFollowsTable();
};

export default {
  createTables,
};
