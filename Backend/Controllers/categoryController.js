import mongoose from "mongoose";
import Category from "../Models/categoryModel.js";
import Car from "../Models/carModel.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ================= PUBLIC: GET ACTIVE CATEGORIES =================
export const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.find({ status: "active" })
      .select("name description image status")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get Public Categories Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= ADMIN: GET ALL CATEGORIES WITH STATS =================
export const getAllCategories = async (req, res) => {
  try {
    const { search, status, carFilter, sort } = req.query;

    const [allCategories, carStats] = await Promise.all([
      Category.find({}).lean(),
      Car.aggregate([
        { $match: { category: { $ne: null } } },
        {
          $group: {
            _id: "$category",
            totalCars: { $sum: 1 },
            activeCars: {
              $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] },
            },
            pendingCars: {
              $sum: {
                $cond: [{ $eq: ["$status", "Pending Approval"] }, 1, 0],
              },
            },
            soldCars: {
              $sum: { $cond: [{ $eq: ["$status", "Sold"] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(carStats.map((s) => [s._id.toString(), s]));

    const enrichedAll = allCategories.map((cat) => {
      const s = statsMap.get(cat._id.toString()) || {};
      return {
        ...cat,
        carCount: s.totalCars || 0,
        totalCars: s.totalCars || 0,
        activeCars: s.activeCars || 0,
        pendingCars: s.pendingCars || 0,
        soldCars: s.soldCars || 0,
      };
    });

    const summary = {
      totalCategories: enrichedAll.length,
      activeCategories: enrichedAll.filter((c) => c.status === "active").length,
      inactiveCategories: enrichedAll.filter((c) => c.status === "inactive")
        .length,
      totalCarsAcrossCategories: enrichedAll.reduce(
        (acc, c) => acc + c.totalCars,
        0
      ),
    };

    let filtered = [...enrichedAll];

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filtered = filtered.filter((c) => regex.test(c.name));
    }

    if (status && status !== "All" && status !== "all") {
      filtered = filtered.filter((c) => c.status === status.toLowerCase());
    }

    if (carFilter === "has-cars") {
      filtered = filtered.filter((c) => c.totalCars > 0);
    } else if (carFilter === "no-cars") {
      filtered = filtered.filter((c) => c.totalCars === 0);
    }

    filtered.sort((a, b) => {
      switch (sort) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "most-cars":
          return b.totalCars - a.totalCars || a.name.localeCompare(b.name);
        case "least-cars":
          return a.totalCars - b.totalCars || a.name.localeCompare(b.name);
        case "name-asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return res.status(200).json({
      success: true,
      summary,
      categories: filtered,
    });
  } catch (error) {
    console.error("Get Categories Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET SINGLE CATEGORY =================
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id).lean();
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const [totalCars, activeCars, pendingCars, soldCars] = await Promise.all([
      Car.countDocuments({ category: id }),
      Car.countDocuments({ category: id, status: "Active" }),
      Car.countDocuments({ category: id, status: "Pending Approval" }),
      Car.countDocuments({ category: id, status: "Sold" }),
    ]);

    return res.status(200).json({
      success: true,
      category: {
        ...category,
        carCount: totalCars,
        totalCars,
        activeCars,
        pendingCars,
        soldCars,
      },
    });
  } catch (error) {
    console.error("Get Category By ID Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= CREATE CATEGORY =================
export const createCategory = async (req, res) => {
  try {
    const { name, description, image, status } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const trimmedName = name.trim();
    const existing = await Category.findOne({
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    const normalizedStatus =
      status && ["active", "inactive"].includes(status.toLowerCase())
        ? status.toLowerCase()
        : "active";

    const category = await Category.create({
      name: trimmedName,
      description: description?.trim() || "",
      image: image?.trim() || "",
      status: normalizedStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category: {
        ...category.toObject(),
        carCount: 0,
        totalCars: 0,
        activeCars: 0,
        pendingCars: 0,
        soldCars: 0,
      },
    });
  } catch (error) {
    console.error("Create Category Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPDATE CATEGORY =================
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const { name, description, image, status } = req.body;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (name?.trim()) {
      const trimmedName = name.trim();
      const duplicate = await Category.findOne({
        name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another category with this name already exists.",
        });
      }
      category.name = trimmedName;
    }

    if (description !== undefined) category.description = description.trim();
    if (image !== undefined) category.image = image.trim();
    if (status && ["active", "inactive"].includes(status.toLowerCase())) {
      category.status = status.toLowerCase();
    }

    await category.save();
    const carCount = await Car.countDocuments({ category: id });

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category: { ...category.toObject(), carCount, totalCars: carCount },
    });
  } catch (error) {
    console.error("Update Category Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= TOGGLE / UPDATE CATEGORY STATUS =================
export const updateCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const normalized = status?.toLowerCase();
    if (!["active", "inactive"].includes(normalized)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'active' or 'inactive'.",
      });
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { status: normalized },
      { new: true }
    ).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const carCount = await Car.countDocuments({ category: id });

    return res.status(200).json({
      success: true,
      message: `Category marked as ${normalized}.`,
      category: { ...category, carCount, totalCars: carCount },
    });
  } catch (error) {
    console.error("Update Category Status Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= DELETE CATEGORY =================
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const linkedCars = await Car.countDocuments({ category: id });
    if (linkedCars > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category because ${linkedCars} car listing(s) reference it.`,
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Category Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
