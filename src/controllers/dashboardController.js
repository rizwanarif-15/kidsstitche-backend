const { Op } = require("sequelize");
const { Product, Order } = require("../models");

// @desc    Get dashboard metrics & summary
// @route   GET /api/dashboard/stats
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Run compact SQL aggregates in parallel instead of loading every order into Node.js.
    const [totalProducts, totalOrders, revenueValue, pendingOrdersCount, recentOrders] =
      await Promise.all([
        Product.count(),
        Order.count(),
        Order.sum("total", {
          where: { status: { [Op.ne]: "cancelled" } },
        }),
        Order.count({ where: { status: "pending" } }),
        Order.findAll({
          order: [["createdAt", "DESC"]],
          limit: 5,
        }),
      ]);

    const totalRevenue = Math.round((Number(revenueValue) || 0) * 100) / 100;

    res.json({
      success: true,
      data: {
        totalProducts,
        totalOrders,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingOrdersCount,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};
