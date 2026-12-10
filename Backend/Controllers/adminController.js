import Admin from "../Models/adminModel.js";
import User from "../Models/userModel.js";
import Car from "../Models/carModel.js";
import "../Models/categoryModel.js";
import Enquiry from "../Models/enquiryModel.js";
import Favourite from "../Models/favouriteModel.js";
import Notification from "../Models/notificationModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { getCookieOptions } from "../utils/cookieOptions.js";
import {
    deleteFromCloudinaryByUrl,
    deleteMultipleFromCloudinary,
} from "../config/cloudinary.js";
import { refundCreditForRejectedCar } from "../utils/creditHelpers.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ================= ADMIN LOGIN =================

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2d"
            }
        );

        // Store JWT in HTTP-only cookie
        res.cookie(
            "adminToken",
            token,
            getCookieOptions(2 * 24 * 60 * 60 * 1000)
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.log("Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// ================= ADMIN PROFILE =================

const getAdminProfile = async (req, res) => {
    try {
        const admin = await Admin.findById(req.adminId)
            .select("-password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Admin profile fetched successfully",
            admin
        });

    } catch (error) {
        console.log("Admin Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// ================= ADMIN LOGOUT =================

const adminLogout = async (req, res) => {
    try {
        res.clearCookie("adminToken", getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Admin logged out successfully"
        });

    } catch (error) {
        console.log("Admin Logout Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// ================= MANAGE USERS =================

const getAllUsers = async (req, res) => {
    try {
        const { search, status, sort } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
        const skip = (page - 1) * limit;

        const filter = {};
        if (search?.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
        }

        if (status && status !== "All") {
            const norm = status.toLowerCase();
            if (norm === "active") filter.isBlocked = false;
            if (norm === "blocked") filter.isBlocked = true;
        }

        let sortObj = { createdAt: -1 };
        if (sort === "oldest") sortObj = { createdAt: 1 };
        if (sort === "name") sortObj = { name: 1 };

        const [users, total, listingCounts] = await Promise.all([
            User.find(filter).select("-password").sort(sortObj).skip(skip).limit(limit).lean(),
            User.countDocuments(filter),
            Car.aggregate([{ $group: { _id: "$seller", count: { $sum: 1 } } }]),
        ]);

        const countMap = new Map(listingCounts.map((c) => [c._id.toString(), c.count]));
        const enriched = users.map((u) => ({
            ...u,
            listingsCount: countMap.get(u._id.toString()) || 0,
        }));

        return res.status(200).json({
            success: true,
            users: enriched,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (error) {
        console.error("Admin Get Users Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const user = await User.findById(id).select("-password").lean();
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const [cars, enquiries] = await Promise.all([
            Car.find({ seller: id }).sort({ createdAt: -1 }),
            Enquiry.find({ $or: [{ buyer: id }, { seller: id }] })
                .populate("car", "name brand model price")
                .sort({ createdAt: -1 }),
        ]);

        return res.status(200).json({
            success: true,
            user,
            cars,
            enquiries,
        });
    } catch (error) {
        console.error("Admin Get User By ID Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, isBlocked } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const isAdminAccount = await Admin.exists({ _id: id });
        if (isAdminAccount) {
            return res.status(403).json({
                success: false,
                message: "Cannot modify an administrator account",
            });
        }

        let nextBlocked = null;
        if (typeof isBlocked === "boolean") {
            nextBlocked = isBlocked;
        } else if (status && ["active", "blocked"].includes(status.toLowerCase())) {
            nextBlocked = status.toLowerCase() === "blocked";
        } else {
            return res.status(400).json({
                success: false,
                message: "Status must be 'active' or 'blocked'",
            });
        }

        const user = await User.findById(id).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        user.isBlocked = nextBlocked;
        user.accountStatus = nextBlocked ? "blocked" : "active";
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User ${nextBlocked ? "blocked" : "unblocked"} successfully`,
            user,
        });
    } catch (error) {
        console.error("Admin Update User Status Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const isAdminAccount = await Admin.exists({ _id: id });
        if (isAdminAccount) {
            return res.status(403).json({
                success: false,
                message: "Cannot delete an administrator account",
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const userCars = await Car.find({ seller: id }).select("_id images");
        const carIds = userCars.map((c) => c._id);
        const allCarImages = userCars.flatMap((c) => c.images || []);

        await Promise.all([
            Favourite.deleteMany({ $or: [{ user: id }, { car: { $in: carIds } }] }),
            Enquiry.deleteMany({ $or: [{ buyer: id }, { seller: id }, { car: { $in: carIds } }] }),
            Notification.deleteMany({ user: id }),
            deleteMultipleFromCloudinary(allCarImages),
            deleteFromCloudinaryByUrl(user.avatar || user.profileImage),
            Car.deleteMany({ seller: id }),
            User.findByIdAndDelete(id),
        ]);

        return res.status(200).json({
            success: true,
            message: "User and associated records deleted successfully",
        });
    } catch (error) {
        console.error("Admin Delete User Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ================= MANAGE CARS =================

const VALID_CAR_STATUSES = ["Pending Approval", "Active", "Rejected", "Sold"];

const normalizeCarStatusInput = (raw) => {
    if (!raw) return null;
    const lower = raw.toLowerCase().trim();
    if (lower === "pending" || lower === "pending approval") return "Pending Approval";
    if (lower === "active" || lower === "approved") return "Active";
    if (lower === "rejected") return "Rejected";
    if (lower === "sold") return "Sold";
    return null;
};

const getAllCarsAdmin = async (req, res) => {
    try {
        const { search, status, category, fuel, transmission, sort } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
        const skip = (page - 1) * limit;

        const filter = {};
        if (search?.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [
                { name: regex },
                { brand: regex },
                { model: regex },
                { city: regex },
                { registrationLocation: regex },
            ];
        }

        if (status && status !== "All") {
            const mapped = normalizeCarStatusInput(status);
            if (mapped) filter.status = mapped;
        }
        if (category && mongoose.Types.ObjectId.isValid(category)) {
            filter.category = category;
        }
        if (fuel && fuel !== "All") filter.fuel = fuel;
        if (transmission && transmission !== "All") filter.transmission = transmission;

        let sortObj = { createdAt: -1 };
        if (sort === "oldest") sortObj = { createdAt: 1 };
        if (sort === "price-asc") sortObj = { price: 1 };
        if (sort === "price-desc") sortObj = { price: -1 };

        const [cars, total] = await Promise.all([
            Car.find(filter)
                .populate("seller", "name email phone city")
                .populate("category", "name")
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
        console.error("Admin Get Cars Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getCarByIdAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid car ID" });
        }

        const car = await Car.findById(id)
            .populate("seller", "name email phone city verified")
            .populate("category", "name");

        if (!car) {
            return res.status(404).json({ success: false, message: "Car listing not found" });
        }

        return res.status(200).json({ success: true, car });
    } catch (error) {
        console.error("Admin Get Car By ID Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateCarStatusAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, rejectionReason } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid car ID" });
        }

        const nextStatus = normalizeCarStatusInput(status);
        if (!nextStatus || !VALID_CAR_STATUSES.includes(nextStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing status",
            });
        }

        const car = await Car.findById(id);
        if (!car) {
            return res.status(404).json({ success: false, message: "Car listing not found" });
        }

        if (car.status === "Sold" && nextStatus !== "Sold") {
            return res.status(400).json({
                success: false,
                message: "Sold listings cannot be transitioned back",
            });
        }

        if (nextStatus === "Rejected" && !rejectionReason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required when rejecting a listing",
            });
        }

        car.status = nextStatus;
        car.rejectionReason = nextStatus === "Rejected" ? rejectionReason.trim() : "";
        await car.save();

        if (nextStatus === "Active") {
            await Notification.create({
                user: car.seller,
                title: "Listing Approved",
                message: `Your ${car.year} ${car.name} listing has been approved and is now live!`,
                type: "listing_approved",
                relatedCar: car._id,
                link: "/user/listings",
            });
        } else if (nextStatus === "Rejected") {
            const refundResult = await refundCreditForRejectedCar(car._id);
            const refundNote = refundResult
                ? " 1 listing credit has been refunded to your account."
                : "";

            await Notification.create({
                user: car.seller,
                title: "Listing Rejected",
                message: `Your ${car.year} ${car.name} listing was rejected: ${car.rejectionReason}.${refundNote}`,
                type: "listing_rejected",
                relatedCar: car._id,
                link: "/user/listings",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Car listing marked as ${nextStatus}`,
            car,
        });
    } catch (error) {
        console.error("Admin Update Car Status Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateCarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid car ID" });
        }

        const car = await Car.findById(id);
        if (!car) {
            return res.status(404).json({ success: false, message: "Car listing not found" });
        }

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
            "category",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                car[field] = req.body[field];
            }
        });

        car.name = `${car.brand} ${car.model}`.trim();
        await car.save();

        return res.status(200).json({
            success: true,
            message: "Car listing updated successfully",
            car,
        });
    } catch (error) {
        console.error("Admin Update Car Error:", error.message);
        return res.status(400).json({ success: false, message: error.message || "Update failed" });
    }
};

const deleteCarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid car ID" });
        }

        const car = await Car.findById(id);
        if (!car) {
            return res.status(404).json({ success: false, message: "Car listing not found" });
        }

        await Promise.all([
            Favourite.deleteMany({ car: id }),
            Enquiry.deleteMany({ car: id }),
            deleteMultipleFromCloudinary(car.images || []),
            Car.findByIdAndDelete(id),
        ]);

        return res.status(200).json({
            success: true,
            message: "Car listing deleted successfully",
        });
    } catch (error) {
        console.error("Admin Delete Car Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ================= MANAGE ENQUIRIES =================

const getAllEnquiriesAdmin = async (req, res) => {
    try {
        const { search, status, date, sort } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
        const skip = (page - 1) * limit;

        const filter = {};
        if (status && status !== "All") {
            filter.status = status;
        }
        if (date) {
            const dayStart = new Date(date);
            if (!Number.isNaN(dayStart.getTime())) {
                const dayEnd = new Date(dayStart);
                dayEnd.setDate(dayEnd.getDate() + 1);
                filter.createdAt = { $gte: dayStart, $lt: dayEnd };
            }
        }

        const sortObj = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

        const all = await Enquiry.find(filter)
            .populate("car", "name brand model price images city")
            .populate("buyer", "name email phone")
            .populate("seller", "name email phone")
            .sort(sortObj);

        const q = search?.trim().toLowerCase();
        const filtered = q
            ? all.filter(
                  (e) =>
                      e.buyer?.name?.toLowerCase().includes(q) ||
                      e.buyerName?.toLowerCase().includes(q) ||
                      e.seller?.name?.toLowerCase().includes(q) ||
                      e.car?.brand?.toLowerCase().includes(q) ||
                      e.car?.model?.toLowerCase().includes(q) ||
                      e.car?.name?.toLowerCase().includes(q)
              )
            : all;

        const total = filtered.length;
        const enquiries = filtered.slice(skip, skip + limit);

        return res.status(200).json({
            success: true,
            enquiries,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (error) {
        console.error("Admin Get Enquiries Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getEnquiryByIdAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
        }

        const enquiry = await Enquiry.findById(id)
            .populate("car", "name brand model price images city")
            .populate("buyer", "name email phone city")
            .populate("seller", "name email phone city");

        if (!enquiry) {
            return res.status(404).json({ success: false, message: "Enquiry not found" });
        }

        return res.status(200).json({ success: true, enquiry });
    } catch (error) {
        console.error("Admin Get Enquiry By ID Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateEnquiryStatusAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
        }

        if (!["New", "Responded", "Closed"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid enquiry status" });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        )
            .populate("car", "name brand model price images city")
            .populate("buyer", "name email phone")
            .populate("seller", "name email phone");

        if (!enquiry) {
            return res.status(404).json({ success: false, message: "Enquiry not found" });
        }

        return res.status(200).json({
            success: true,
            message: `Enquiry marked as ${status}`,
            enquiry,
        });
    } catch (error) {
        console.error("Admin Update Enquiry Status Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const deleteEnquiryAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
        }

        const deleted = await Enquiry.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Enquiry not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully",
        });
    } catch (error) {
        console.error("Admin Delete Enquiry Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export {
    adminLogin,
    getAdminProfile,
    adminLogout,
    getAllUsers,
    getUserById,
    updateUserStatus,
    deleteUser,
    getAllCarsAdmin,
    getCarByIdAdmin,
    updateCarStatusAdmin,
    updateCarAdmin,
    deleteCarAdmin,
    getAllEnquiriesAdmin,
    getEnquiryByIdAdmin,
    updateEnquiryStatusAdmin,
    deleteEnquiryAdmin,
};