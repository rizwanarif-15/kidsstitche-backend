const express = require("express");
const router = express.Router();

const productRoutes = require("./productRoutes");
const orderRoutes = require("./orderRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const bannerRoutes = require("./bannerRoutes");

router.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Kidstiches E-Commerce API",
    database: "Neon PostgreSQL",
  });
});

router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/banners", bannerRoutes);

module.exports = router;
