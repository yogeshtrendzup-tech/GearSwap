import User from "../Models/userModel.js";
import Car from "../Models/carModel.js";
import Enquiry from "../Models/enquiryModel.js";
import Category from "../Models/categoryModel.js";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const aggregateByMonth = async (Model, matchStage = {}) => {
  const year = new Date().getFullYear();
  const startOfYear = new Date(year, 0, 1);

  const rows = await Model.aggregate([
    { $match: { createdAt: { $gte: startOfYear }, ...matchStage } },
    {
      $group: {
        _id: { $month: "$createdAt" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const map = new Map(rows.map((r) => [r._id, r.count]));
  return MONTH_NAMES.map((month, idx) => ({
    month,
    count: map.get(idx + 1) || 0,
  }));
};

// ================= ADMIN DASHBOARD =================
export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCars,
      activeCars,
      pendingCars,
      rejectedCars,
      soldCars,
      totalEnquiries,
      newEnquiries,
      totalCategories,
      recentUsers,
      recentCars,
      recentEnquiries,
      monthlyListings,
      monthlyUsers,
      categoryAgg,
    ] = await Promise.all([
      User.countDocuments(),
      Car.countDocuments(),
      Car.countDocuments({ status: "Active" }),
      Car.countDocuments({ status: "Pending Approval" }),
      Car.countDocuments({ status: "Rejected" }),
      Car.countDocuments({ status: "Sold" }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "New" }),
      Category.countDocuments(),
      User.find().select("-password").sort({ createdAt: -1 }).limit(5),
      Car.find()
        .populate("seller", "name email city")
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .limit(5),
      Enquiry.find()
        .populate("car", "name brand model price city")
        .populate("buyer", "name email")
        .populate("seller", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
      aggregateByMonth(Car),
      aggregateByMonth(User),
      Car.aggregate([
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "catInfo",
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [{ $arrayElemAt: ["$catInfo.name", 0] }, "Uncategorized"],
            },
            cars: { $sum: 1 },
          },
        },
        { $sort: { cars: -1 } },
      ]),
    ]);

    const categoryStats = categoryAgg.map((c) => ({
      name: c._id,
      cars: c.cars,
    }));

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCars,
        activeCars,
        pendingCars,
        rejectedCars,
        soldCars,
        totalEnquiries,
        newEnquiries,
        totalCategories,
      },
      recentUsers,
      recentCars,
      recentEnquiries,
      monthlyListings,
      monthlyUsers,
      categoryStats,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= ADMIN ANALYTICS =================
export const getAdminAnalytics = async (req, res) => {
  try {
    const { range } = req.query;
    const now = new Date();
    let dateFilter = {};

    if (range === "30days") {
      dateFilter = {
        createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
      };
    } else if (range === "6months") {
      dateFilter = {
        createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
      };
    } else if (range === "year") {
      dateFilter = {
        createdAt: { $gte: new Date(now.getFullYear(), 0, 1) },
      };
    }

    const [
      totalUsers,
      activeUsers,
      blockedUsers,
      totalCars,
      activeListings,
      pendingListings,
      rejectedListings,
      soldCars,
      totalEnquiries,
      newEnquiries,
      respondedEnquiries,
      closedEnquiries,
      monthlyUsers,
      monthlyListings,
      monthlyEnquiries,
      monthlySoldCars,
      categoryAgg,
    ] = await Promise.all([
      User.countDocuments(dateFilter),
      User.countDocuments({ ...dateFilter, isBlocked: false }),
      User.countDocuments({ ...dateFilter, isBlocked: true }),
      Car.countDocuments(dateFilter),
      Car.countDocuments({ ...dateFilter, status: "Active" }),
      Car.countDocuments({ ...dateFilter, status: "Pending Approval" }),
      Car.countDocuments({ ...dateFilter, status: "Rejected" }),
      Car.countDocuments({ ...dateFilter, status: "Sold" }),
      Enquiry.countDocuments(dateFilter),
      Enquiry.countDocuments({ ...dateFilter, status: "New" }),
      Enquiry.countDocuments({ ...dateFilter, status: "Responded" }),
      Enquiry.countDocuments({ ...dateFilter, status: "Closed" }),
      aggregateByMonth(User),
      aggregateByMonth(Car),
      aggregateByMonth(Enquiry),
      aggregateByMonth(Car, { status: "Sold" }),
      Car.aggregate([
        { $match: dateFilter },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "catInfo",
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [{ $arrayElemAt: ["$catInfo.name", 0] }, "Uncategorized"],
            },
            cars: { $sum: 1 },
          },
        },
        { $sort: { cars: -1 } },
      ]),
    ]);

    const categoryStats = categoryAgg.map((c) => ({
      name: c._id,
      cars: c.cars,
      percentage: totalCars > 0 ? Math.round((c.cars / totalCars) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalCars,
        activeListings,
        soldCars,
        totalEnquiries,
      },
      monthlyStats: {
        monthlyUsers,
        monthlyListings,
        monthlyEnquiries,
        monthlySoldCars,
      },
      categoryStats,
      carStats: {
        active: activeListings,
        pending: pendingListings,
        rejected: rejectedListings,
        sold: soldCars,
      },
      userStats: {
        active: activeUsers,
        blocked: blockedUsers,
      },
      enquiryStats: {
        new: newEnquiries,
        responded: respondedEnquiries,
        closed: closedEnquiries,
      },
    });
  } catch (error) {
    console.error("Admin Analytics Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
