const express = require("express");
const router = express.Router();
// Public storefront reads; writes are authenticated by the server-only banner key.
const bannerController = require("../controllers/bannerController");

router.get("/", bannerController.getBanners);
router.put("/", bannerController.updateBanners);

module.exports = router;
