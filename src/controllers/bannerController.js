const { sequelize } = require("../config/database");

const DEFAULT_BANNERS = ["/banner-1.png", "/banner-2.png", "/banner-3.png", "/banner-4.png"];

exports.getBanners = async (req, res, next) => {
  try {
    const [rows] = await sequelize.query("SELECT banners, updated_at FROM site_banners WHERE id = 1");
    res.set("Cache-Control", "no-store");
    res.json({ success: true, data: rows[0]?.banners || DEFAULT_BANNERS, updatedAt: rows[0]?.updated_at || null });
  } catch (error) { next(error); }
};

exports.updateBanners = async (req, res, next) => {
  try {
    const banners = req.body?.banners;
    if (!Array.isArray(banners) || banners.length !== 4 || banners.some((item) =>
      typeof item !== "string" || item.length > 7_000_000 ||
      !(item.startsWith("https://") || item.startsWith("http://") || item.startsWith("data:image/"))
    )) {
      return res.status(400).json({ success: false, message: "Exactly four valid image URLs or image uploads are required." });
    }

    await sequelize.query(
      "INSERT INTO site_banners (id, banners, updated_at) VALUES (1, CAST(:banners AS jsonb), NOW()) ON CONFLICT (id) DO UPDATE SET banners = EXCLUDED.banners, updated_at = NOW()",
      { replacements: { banners: JSON.stringify(banners) } }
    );
    res.set("Cache-Control", "no-store");
    res.json({ success: true, message: "Homepage banners updated.", data: banners });
  } catch (error) { next(error); }
};
