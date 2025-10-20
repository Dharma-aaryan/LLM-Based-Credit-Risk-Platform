// server/db.js
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const cfg = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  database: process.env.DB_NAME || "credit_risk_db",
  waitForConnections: true,
  connectionLimit: 10,
};

// Only set password if it’s provided and not just whitespace
if (typeof process.env.DB_PASSWORD === "string" && process.env.DB_PASSWORD.trim().length > 0) {
  cfg.password = process.env.DB_PASSWORD;
}

export const pool = mysql.createPool(cfg);
