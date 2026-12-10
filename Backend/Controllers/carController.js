import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Car from "../Models/carModel.js";
import Category from "../Models/categoryModel.js";
import User from "../Models/userModel.js";
import Favourite from "../Models/favouriteModel.js";
import Enquiry from "../Models/enquiryModel.js";
import Notification from "../Models/notificationModel.js";
import ListingCreditHistory from "../Models/listingCreditHistoryModel.js";
import {
  uploadBufferToCloudinary,
  deleteMultipleFromCloudinary,
} from "../config/cloudinary.js";
import {
  runWithOptionalTransaction,
  deductListingCreditAtomic,
  rollbackDeductedCredit,
  ensureDefaultPackageAndUserCredits,
} from "../utils/creditHelpers.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ================= PUBLIC: ACTIVE LISTINGS =================
export const getActiveCars = async (req, res) => {
  try {
    const {
      search,
      city,
      brand,
      fuel,
      transmission,
      category,
      categories,
      minPrice,
      maxPrice,
      year,
      sort,
    } = req.query;

    const filter = { status: "Active" };

    const rawCategoryIds = [];
    if (category) rawCategoryIds.push(category);
    if (categories) {
      String(categories)
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
        .forEach((id) => rawCategoryIds.push(id));
    }

    if (rawCategoryIds.length > 0) {
      const invalidId = rawCategoryIds.find(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      );
      if (invalidId) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID in filter.",
        });
      }
      filter.category =
        rawCategoryIds.length === 1
          ? rawCategoryIds[0]
          : { $in: rawCategoryIds };
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }, { brand: regex }, { model: regex }];
    }
    if (brand?.trim()) {
      const brandList = String(brand)
        .split(",")
        .map((b) => b.trim())
        .filter(Boolean);
      if (brandList.length === 1) {
        filter.brand = new RegExp(`^${escapeRegex(brandList[0])}$`, "i");
      } else if (brandList.length > 1) {
        filter.brand = {
          $in: brandList.map((b) => new RegExp(`^${escapeRegex(b)}$`, "i")),
        };
      }
    }
    if (city?.trim() && city !== "All Locations") {
      filter.city = new RegExp(escapeRegex(city.trim()), "i");
    }
    if (fuel?.trim()) filter.fuel = fuel.trim();
    if (transmission?.trim()) filter.transmission = transmission.trim();
    if (year && !Number.isNaN(Number(year))) filter.year = Number(year);

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    let sortObj = { createdAt: -1 };
    if (sort === "price-asc" || sort === "low") sortObj = { price: 1 };
    if (sort === "price-desc" || sort === "high") sortObj = { price: -1 };

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const [cars, total] = await Promise.all([
      Car.find(filter)
        .populate("seller", "name city verified")
        .populate("category", "name status")
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Car.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      cars,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Get Active Cars Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= PROTECTED: USER'S OWN LISTINGS =================
export const getMyCars = async (req, res) => {
  try {
    const { search, status, sort } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { seller: req.userId };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { name: regex },
        { brand: regex },
        { model: regex },
        { city: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === "price-asc") sortObj = { price: 1 };
    if (sort === "price-desc") sortObj = { price: -1 };

    const [cars, total] = await Promise.all([
      Car.find(filter).populate("category", "name").sort(sortObj).skip(skip).limit(limit),
      Car.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      cars,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Get My Cars Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= PROTECTED: USER'S SINGLE LISTING =================
export const getMyCarById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(id).populate("category", "name");
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car listing not found.",
      });
    }

    if (car.seller.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this listing.",
      });
    }

    return res.status(200).json({ success: true, car });
  } catch (error) {
    console.error("Get My Car By ID Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= PUBLIC/OWNER: SINGLE CAR DETAILS =================
export const getCarById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(id)
      .populate("seller", "name city phone email verified")
      .populate("category", "name");

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (car.status !== "Active") {
      let viewerId = null;
      const token = req.cookies?.userToken;
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          viewerId = decoded?.id;
        } catch {
          viewerId = null;
        }
      }

      if (!viewerId || car.seller?._id?.toString() !== viewerId) {
        return res.status(403).json({
          success: false,
          message: "This car listing is not publicly available.",
        });
      }
    }

    return res.status(200).json({ success: true, car });
  } catch (error) {
    console.error("Get Car By ID Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= CREATE CAR LISTING =================
export const createCar = async (req, res) => {
  try {
    const {
      brand,
      model,
      year,
      price,
      km,
      fuel,
      transmission,
      ownership,
      registrationLocation,
      city,
      description,
      category,
    } = req.body;

    if (
      !brand?.trim() ||
      !model?.trim() ||
      !year ||
      !price ||
      km === undefined ||
      km === "" ||
      !fuel ||
      !transmission ||
      !ownership ||
      !registrationLocation?.trim() ||
      !city?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All required car fields must be provided.",
      });
    }

    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid car category.",
      });
    }

    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(404).json({
        success: false,
        message: "Selected category does not exist.",
      });
    }

    if (categoryDoc.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Selected category is inactive or unavailable.",
      });
    }

    await ensureDefaultPackageAndUserCredits();

    // Pre-check available credits before uploading images to Cloudinary
    const seller = await User.findById(req.userId);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller account not found.",
      });
    }

    const totalAvailable =
      Number(seller.freeListingCredits ?? 0) +
      Number(seller.paidListingCredits ?? 0);

    if (totalAvailable < 1) {
      return res.status(403).json({
        success: false,
        code: "NO_LISTING_CREDITS",
        message:
          "You have 0 listing credits remaining. Purchase a GearSwap Seller Pack to add more car listings.",
      });
    }

    const uploadedResults = await Promise.all(
      (req.files || []).map((file) =>
        uploadBufferToCloudinary(file.buffer, "gearswap/cars")
      )
    );
    const uploadedImages = uploadedResults.map((r) => r.secure_url);

    let createdResult;
    try {
      createdResult = await runWithOptionalTransaction(async (session) => {
        const deduction = await deductListingCreditAtomic(req.userId, session);
        if (!deduction) {
          const err = new Error(
            "You have 0 listing credits remaining. Purchase a GearSwap Seller Pack to add more car listings."
          );
          err.status = 403;
          err.code = "NO_LISTING_CREDITS";
          throw err;
        }

        const carPayload = {
          seller: req.userId,
          category: categoryDoc._id,
          brand: brand.trim(),
          model: model.trim(),
          name: `${brand.trim()} ${model.trim()}`,
          year: Number(year),
          price: Number(price),
          km: Number(km),
          fuel,
          transmission,
          ownership,
          registrationLocation: registrationLocation.trim(),
          city: city.trim(),
          description: description.trim(),
          images: uploadedImages,
          status: "Pending Approval",
          creditTypeUsed: deduction.creditType,
          rejectionRefunded: false,
        };

        let carDoc;
        try {
          if (session) {
            const [inserted] = await Car.create([carPayload], { session });
            carDoc = inserted;
          } else {
            carDoc = await Car.create(carPayload);
          }
        } catch (carErr) {
          if (!session) {
            await rollbackDeductedCredit(req.userId, deduction.creditType, null);
          }
          throw carErr;
        }

        const historyPayload = {
          user: req.userId,
          action:
            deduction.creditType === "FREE"
              ? "FREE_CREDIT_USED"
              : "PAID_CREDIT_USED",
          credits: -1,
          creditType: deduction.creditType,
          balanceAfter: {
            free: deduction.user.freeListingCredits ?? 0,
            paid: deduction.user.paidListingCredits ?? 0,
          },
          car: carDoc._id,
          description: `Used 1 ${deduction.creditType.toLowerCase()} listing credit for ${carDoc.year} ${carDoc.name}`,
        };

        const notifPayload = {
          user: req.userId,
          title: "Car Listing Submitted",
          message: `Your ${carDoc.year} ${carDoc.name} listing has been submitted and is Pending Approval.`,
          type: "listing",
          relatedCar: carDoc._id,
          link: "/user/listings",
        };

        if (session) {
          await ListingCreditHistory.create([historyPayload], { session });
          await Notification.create([notifPayload], { session });
        } else {
          await ListingCreditHistory.create(historyPayload);
          await Notification.create(notifPayload);
        }

        return { car: carDoc, updatedUser: deduction.user };
      });
    } catch (txErr) {
      await deleteMultipleFromCloudinary(uploadedImages).catch(() => {});
      if (txErr.status === 403) {
        return res.status(403).json({
          success: false,
          code: txErr.code || "NO_LISTING_CREDITS",
          message: txErr.message,
        });
      }
      throw txErr;
    }

    await createdResult.car.populate("category", "name status");

    return res.status(201).json({
      success: true,
      message: "Car listing submitted for approval.",
      car: createdResult.car,
      credits: {
        freeListingCredits: createdResult.updatedUser.freeListingCredits ?? 0,
        paidListingCredits: createdResult.updatedUser.paidListingCredits ?? 0,
        totalAvailableCredits:
          (createdResult.updatedUser.freeListingCredits ?? 0) +
          (createdResult.updatedUser.paidListingCredits ?? 0),
      },
    });
  } catch (error) {
    console.error("Create Car Error:", error.message);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create car listing.",
    });
  }
};

// ================= UPDATE OWN CAR LISTING =================
export const updateMyCar = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car listing not found.",
      });
    }

    if (car.seller.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this listing.",
      });
    }

    const criticalFields = ["brand", "model", "year", "price", "km", "fuel", "transmission"];
    let criticalChanged = false;

    const allowedFields = [
      "brand",
      "model",
      "year",
      "price",
      "km",
      "fuel",
      "transmission",
      "ownership",
      "registrationLocation",
      "city",
      "description",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined && String(req.body[field]) !== String(car[field])) {
        if (criticalFields.includes(field)) criticalChanged = true;
        car[field] = req.body[field];
      }
    });

    if (req.body.removedImages) {
      const toRemove = Array.isArray(req.body.removedImages)
        ? req.body.removedImages
        : [req.body.removedImages];
      await deleteMultipleFromCloudinary(toRemove);
      car.images = car.images.filter((img) => !toRemove.includes(img));
    }

    if (req.files && req.files.length > 0) {
      const uploadedResults = await Promise.all(
        req.files.map((file) =>
          uploadBufferToCloudinary(file.buffer, "gearswap/cars")
        )
      );
      const added = uploadedResults.map((r) => r.secure_url);
      car.images = [...car.images, ...added].slice(0, 8);
    }

    // Never allow user to self-approve; reset active/rejected listings to Pending Approval if core specs changed
    if (criticalChanged && (car.status === "Active" || car.status === "Rejected")) {
      car.status = "Pending Approval";
    }

    car.name = `${car.brand} ${car.model}`.trim();
    await car.save();

    return res.status(200).json({
      success: true,
      message: "Car listing updated successfully.",
      car,
    });
  } catch (error) {
    console.error("Update Car Error:", error.message);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update listing.",
    });
  }
};

// ================= MARK OWN CAR AS SOLD =================
export const markCarAsSold = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car listing not found.",
      });
    }

    if (car.seller.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this listing.",
      });
    }

    if (car.status === "Sold") {
      return res.status(400).json({
        success: false,
        message: "Listing is already marked as sold.",
      });
    }

    if (car.status === "Pending Approval") {
      return res.status(400).json({
        success: false,
        message: "Pending listings cannot be marked as sold until approved.",
      });
    }

    if (car.status === "Rejected") {
      return res.status(400).json({
        success: false,
        message: "Rejected listings cannot be marked as sold.",
      });
    }

    if (car.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Only active listings can be marked as sold.",
      });
    }

    car.status = "Sold";
    await car.save();

    await Notification.create({
      user: req.userId,
      title: "Listing Marked as Sold",
      message: `Your ${car.year} ${car.name} listing has been marked as Sold.`,
      type: "listing_sold",
      relatedCar: car._id,
      link: "/user/listings",
    });

    return res.status(200).json({
      success: true,
      message: "Car marked as sold.",
      car,
    });
  } catch (error) {
    console.error("Mark Car Sold Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= DELETE OWN CAR LISTING =================
export const deleteMyCar = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car listing not found.",
      });
    }

    if (car.seller.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this listing.",
      });
    }

    // Explicit cleanup of related favourites, enquiries, and Cloudinary images
    await Promise.all([
      Favourite.deleteMany({ car: id }),
      Enquiry.deleteMany({ car: id }),
      deleteMultipleFromCloudinary(car.images || []),
      Car.findByIdAndDelete(id),
    ]);

    return res.status(200).json({
      success: true,
      message: "Car listing deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Car Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
