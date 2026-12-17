const { Sequelize } = require("sequelize");
require("pg"); // Ensure Vercel bundles the PostgreSQL driver used by Sequelize.
require("dotenv").config();

const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;

if (!databaseUrl) {
  console.warn(
    "[WARNING] DATABASE_URL is not set in .env! Please set your Neon PostgreSQL connection string."
  );
}

// Configure Sequelize for Neon (PostgreSQL with SSL)
const sequelize = new Sequelize(databaseUrl || "postgres://localhost:5432/neondb", {
  dialect: "postgres",
  protocol: "postgres",
  logging: process.env.NODE_ENV === "development" ? (msg) => console.log(`[SQL] ${msg}`) : false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false, // Required for Neon serverless pooler
    },
  },
  // Keep the per-instance pool small: Vercel can run many serverless instances.
  // Neon pooled URLs should be used for serverless deployments.
  pool: {
    max: 3,
    min: 0,
    acquire: 15000,
    idle: 10000,
    evict: 1000,
  },
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log(" [Neon DB] Connected successfully to Neon PostgreSQL database.");
  } catch (error) {
    console.error("[Neon DB Error] Could not connect to database:", error.message);
    throw error;
  }
};

module.exports = {
  sequelize,
  testConnection,
};
