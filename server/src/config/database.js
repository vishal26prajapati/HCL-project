const mysql = require("mysql2/promise");
const { Sequelize } = require("sequelize");

const databaseName = process.env.DB_NAME || "research_agent";
const databaseUser = process.env.DB_USER || "root";
const databasePassword = process.env.DB_PASSWORD || "";
const databaseHost = process.env.DB_HOST || "127.0.0.1";
const databasePort = Number(process.env.DB_PORT || 3306);
const isDevelopment = process.env.NODE_ENV !== "production";

const sequelize = new Sequelize(databaseName, databaseUser, databasePassword, {
  dialect: "mysql",
  host: databaseHost,
  port: databasePort,
  logging: false,
  define: {
    underscored: true,
    freezeTableName: false,
  },
});

const ensureDatabase = async () => {
  const connection = await mysql.createConnection({
    host: databaseHost,
    port: databasePort,
    user: databaseUser,
    password: databasePassword,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
  );

  await connection.end();
};

const connectDatabase = async () => {
  await ensureDatabase();
  await sequelize.authenticate();

  const { syncModels } = require("../models");
  syncModels(sequelize);

  await sequelize.sync({ alter: isDevelopment });
};

module.exports = {
  connectDatabase,
  sequelize,
};
