const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const { sequelize, testConnection } = require("./src/config/database");
const apiRoutes = require("./src/routes");
const errorHandler = require("./src/middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

const defaultOrigins = [
  "https://www.kidsstitch.com",
  "https://kidsstitch.com",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4173",
];
const envOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((url) => url.trim()).filter(Boolean)
  : [];
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin) || (origin && (origin.endsWith(".vercel.app") || origin.endsWith(".kidsstitch.com")))) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Kidstiches E-Commerce API",
    documentation: "/api/health",
    endpoints: { products: "/api/products", orders: "/api/orders", dashboard: "/api/dashboard/stats", banners: "/api/banners" },
  });
});

let databaseInitialization;
async function ensureDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not configured");
  }
  if (!databaseInitialization) {
    databaseInitialization = (async () => {
      await testConnection();

      // Never run schema synchronization during production serverless cold starts.
      if (process.env.NODE_ENV !== "production") {
        await sequelize.sync();
      }

      // Small dedicated table for the four editable homepage banner images.
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS site_banners (
          id INTEGER PRIMARY KEY,
          banners JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
    })().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }
  return databaseInitialization;
}

app.use("/api", async (req, res, next) => {
  try {
    await ensureDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api", apiRoutes);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => console.log(`Kidstiches API listening on port ${PORT}`));
}

module.exports = app;
