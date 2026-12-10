import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";
import { OAuth2Client } from "google-auth-library";
import User from "../Models/userModel.js";
import Car from "../Models/carModel.js";
import Enquiry from "../Models/enquiryModel.js";
import Favourite from "../Models/favouriteModel.js";
import Notification from "../Models/notificationModel.js";
import { getCookieOptions } from "../utils/cookieOptions.js";
import {
  uploadBufferToCloudinary,
  deleteFromCloudinaryByUrl,
} from "../config/cloudinary.js";

const USER_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const MAX_FORGOT_ATTEMPTS = 5;
const FORGOT_LOCK_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;

const sanitizeUser = (userDoc) => ({
  id: userDoc._id,
  name: userDoc.name,
  email: userDoc.email,
  phone: userDoc.phone || "",
  city: userDoc.city || "",
  address: userDoc.address || "",
  bio: userDoc.bio || "",
  avatar: userDoc.avatar || userDoc.profileImage || "",
  profileImage: userDoc.profileImage || userDoc.avatar || "",
  role: userDoc.role || "user",
  authProvider: userDoc.authProvider || "local",
  hasSecurityQuestion: Boolean(userDoc.securityQuestion),
  securityQuestion: userDoc.securityQuestion || "",
  verified: userDoc.verified,
  accountStatus: userDoc.accountStatus || (userDoc.isBlocked ? "blocked" : "active"),
  isBlocked: Boolean(userDoc.isBlocked),
  freeListingCredits: Number(userDoc.freeListingCredits ?? 2),
  paidListingCredits: Number(userDoc.paidListingCredits ?? 0),
  totalAvailableCredits:
    Number(userDoc.freeListingCredits ?? 2) +
    Number(userDoc.paidListingCredits ?? 0),
  totalListingsCreated: Number(userDoc.totalListingsCreated ?? 0),
  totalPackagesPurchased: Number(userDoc.totalPackagesPurchased ?? 0),
  createdAt: userDoc.createdAt,
});

const signUserToken = (userDoc) =>
  jwt.sign(
    {
      id: userDoc._id,
      role: "user",
      tokenVersion: userDoc.tokenVersion || 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const normalizeSecurityAnswer = (ans) =>
  String(ans || "")
    .trim()
    .toLowerCase();

// ================= REGISTER =================
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      city,
      securityQuestion,
      securityAnswer,
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (!securityQuestion?.trim() || !securityAnswer?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Security question and answer are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const securityAnswerHash = await bcrypt.hash(
      normalizeSecurityAnswer(securityAnswer),
      10
    );

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      city: city?.trim() || "",
      password,
      authProvider: "local",
      securityQuestion: securityQuestion.trim(),
      securityAnswerHash,
    });

    await Notification.create({
      user: user._id,
      title: "Welcome to GearSwap",
      message:
        "Your account is ready! Post your car or browse verified listings.",
      type: "general",
    });

    const token = signUserToken(user);
    res.cookie("userToken", token, getCookieOptions(USER_COOKIE_MAX_AGE));

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register User Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= LOGIN =================
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isBlocked || user.accountStatus === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    const token = signUserToken(user);
    res.cookie("userToken", token, getCookieOptions(USER_COOKIE_MAX_AGE));

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login User Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GOOGLE OAUTH LOGIN / REGISTER =================
export const googleLogin = async (req, res) => {
  try {
    const idToken = req.body.idToken || req.body.credential;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      return res.status(500).json({
        success: false,
        message: "Google OAuth is not configured on the server.",
      });
    }

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Google ID token is required.",
      });
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload?.sub || !payload?.email || !payload?.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify Google account.",
      });
    }

    const googleId = payload.sub;
    const normalizedEmail = payload.email.toLowerCase().trim();

    let user = await User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    });

    if (user) {
      if (user.isBlocked || user.accountStatus === "blocked") {
        return res.status(403).json({
          success: false,
          message: "Your account has been blocked. Please contact support.",
        });
      }

      // Securely link googleId to existing verified email without touching password
      if (!user.googleId) {
        user.googleId = googleId;
        if (!user.avatar && payload.picture) {
          user.avatar = payload.picture;
          user.profileImage = payload.picture;
        }
        await user.save();
      }
    } else {
      user = await User.create({
        name: payload.name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        googleId,
        authProvider: "google",
        avatar: payload.picture || "",
        profileImage: payload.picture || "",
        verified: true,
      });

      await Notification.create({
        user: user._id,
        title: "Welcome to GearSwap",
        message:
          "Your Google account is connected! Complete your security question in My Profile for password recovery.",
        type: "general",
      });
    }

    const token = signUserToken(user);
    res.cookie("userToken", token, getCookieOptions(USER_COOKIE_MAX_AGE));

    return res.status(200).json({
      success: true,
      message: "Google login successful.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Google Login Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired Google token.",
    });
  }
};

// ================= FORGOT PASSWORD: STEP 1 REQUEST =================
export const forgotPasswordRequest = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("securityQuestion isBlocked accountStatus");

    if (
      !user ||
      user.isBlocked ||
      user.accountStatus === "blocked" ||
      !user.securityQuestion
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Unable to initiate password recovery with the provided details.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Please answer your security question to continue.",
      securityQuestion: user.securityQuestion,
    });
  } catch (error) {
    console.error("Forgot Password Request Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= FORGOT PASSWORD: STEP 2 VERIFY ANSWER =================
export const forgotPasswordVerify = async (req, res) => {
  try {
    const { email, securityAnswer } = req.body;
    if (!email?.trim() || !securityAnswer?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email and security answer are required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+securityAnswerHash +forgotAttempts +forgotLockedUntil");

    if (!user || !user.securityAnswerHash) {
      return res.status(401).json({
        success: false,
        message: "Verification failed. Please check your details.",
      });
    }

    if (user.forgotLockedUntil && user.forgotLockedUntil > new Date()) {
      return res.status(429).json({
        success: false,
        message:
          "Too many incorrect attempts. Please try again in 15 minutes.",
      });
    }

    const isMatch = await bcrypt.compare(
      normalizeSecurityAnswer(securityAnswer),
      user.securityAnswerHash
    );

    if (!isMatch) {
      user.forgotAttempts = (user.forgotAttempts || 0) + 1;
      if (user.forgotAttempts >= MAX_FORGOT_ATTEMPTS) {
        user.forgotLockedUntil = new Date(Date.now() + FORGOT_LOCK_MS);
        user.forgotAttempts = 0;
      }
      await user.save();

      return res.status(401).json({
        success: false,
        message: "Verification failed. Please check your details.",
      });
    }

    const rawResetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(rawResetToken)
      .digest("hex");

    user.forgotAttempts = 0;
    user.forgotLockedUntil = null;
    user.resetTokenHash = resetTokenHash;
    user.resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Security answer verified.",
      resetToken: rawResetToken,
    });
  } catch (error) {
    console.error("Forgot Password Verify Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= FORGOT PASSWORD: STEP 3 RESET PASSWORD =================
export const forgotPasswordReset = async (req, res) => {
  try {
    const { email, resetToken, newPassword, confirmPassword } = req.body;

    if (!email?.trim() || !resetToken || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, reset token, and new password are required.",
      });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(String(resetToken))
      .digest("hex");

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetTokenHash +resetTokenExpiresAt");

    if (
      !user ||
      !user.resetTokenHash ||
      user.resetTokenHash !== tokenHash ||
      !user.resetTokenExpiresAt ||
      user.resetTokenExpiresAt < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
    }

    // Update password, consume single-use reset token, and invalidate existing sessions
    user.password = newPassword;
    user.resetTokenHash = "";
    user.resetTokenExpiresAt = null;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    res.clearCookie("userToken", getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login with your new password.",
    });
  } catch (error) {
    console.error("Forgot Password Reset Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPDATE SECURITY QUESTION (PROTECTED) =================
export const updateSecurityQuestion = async (req, res) => {
  try {
    const { securityQuestion, securityAnswer } = req.body;

    if (!securityQuestion?.trim() || !securityAnswer?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Security question and answer are required.",
      });
    }

    const securityAnswerHash = await bcrypt.hash(
      normalizeSecurityAnswer(securityAnswer),
      10
    );

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        securityQuestion: securityQuestion.trim(),
        securityAnswerHash,
      },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Security question updated successfully.",
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    console.error("Update Security Question Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= LOGOUT =================
export const logoutUser = async (req, res) => {
  try {
    res.clearCookie("userToken", getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout User Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET PROFILE =================
export const getUserProfile = async (req, res) => {
  try {
    const user = req.user || (await User.findById(req.userId).select("-password"));
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Get User Profile Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPDATE PROFILE =================
export const updateUserProfile = async (req, res) => {
  try {
    const { name, email, phone, city, address, bio } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Full name is required.",
      });
    }

    const updateFields = {
      name: name.trim(),
      phone: phone?.trim() || "",
      city: city?.trim() || "",
      address: address?.trim() || "",
      bio: bio?.trim() || "",
    };

    if (email?.trim()) {
      const normalizedEmail = email.toLowerCase().trim();
      const emailConflict = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.userId },
      });

      if (emailConflict) {
        return res.status(409).json({
          success: false,
          message: "Email is already in use by another account.",
        });
      }
      updateFields.email = normalizedEmail;
    }

    // Only allow safe profile fields; never allow role/accountStatus/isBlocked/password updates here
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      updateFields,
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    console.error("Update Profile Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPLOAD PROFILE IMAGE =================
export const uploadUserAvatar = async (req, res) => {
  try {
    const uploadedFile =
      req.file ||
      req.files?.image?.[0] ||
      req.files?.avatar?.[0];

    if (!uploadedFile) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file.",
      });
    }

    const existingUser = await User.findById(req.userId).select("avatar profileImage");
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const uploaded = await uploadBufferToCloudinary(
      uploadedFile.buffer,
      "gearswap/avatars"
    );
    const imageUrl = uploaded.secure_url;

    // Remove previous Cloudinary avatar if replacing
    await deleteFromCloudinaryByUrl(existingUser.avatar || existingUser.profileImage);

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { avatar: imageUrl, profileImage: imageUrl },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully.",
      profileImage: imageUrl,
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    console.error("Upload Avatar Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= CHANGE PASSWORD =================
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required.",
      });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }

    const user = await User.findById(req.userId).select("+password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // pre("save") hook hashes plain password once
    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= DASHBOARD SUMMARY & RECENT ACTIVITY =================
export const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.userId;

    const [
      totalListings,
      activeListings,
      pendingListings,
      totalEnquiries,
      favouriteCars,
      recentListings,
      recentEnquiries,
      recentNotifications,
      unreadNotificationsCount,
    ] = await Promise.all([
      Car.countDocuments({ seller: userId }),
      Car.countDocuments({ seller: userId, status: "Active" }),
      Car.countDocuments({ seller: userId, status: "Pending Approval" }),
      Enquiry.countDocuments({
        $or: [{ buyer: userId }, { seller: userId }],
      }),
      Favourite.countDocuments({ user: userId }),
      Car.find({ seller: userId }).sort({ createdAt: -1 }).limit(4),
      Enquiry.find({ $or: [{ buyer: userId }, { seller: userId }] })
        .populate("car", "name brand model year price images city")
        .populate("buyer", "name email phone")
        .populate("seller", "name email phone")
        .sort({ createdAt: -1 })
        .limit(4),
      Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(4),
      Notification.countDocuments({ user: userId, read: false }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalListings,
        activeListings,
        pendingListings,
        totalEnquiries,
        favouriteCars,
        unreadNotificationsCount,
      },
      recentListings,
      recentEnquiries,
      recentNotifications,
    });
  } catch (error) {
    console.error("Dashboard Summary Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= FAVOURITES (USING FAVOURITE MODEL) =================
export const getFavourites = async (req, res) => {
  try {
    const records = await Favourite.find({ user: req.userId })
      .populate({
        path: "car",
        populate: { path: "seller", select: "name city phone" },
      })
      .sort({ createdAt: -1 });

    const favourites = records
      .map((r) => r.car)
      .filter((car) => Boolean(car));

    return res.status(200).json({
      success: true,
      favourites,
    });
  } catch (error) {
    console.error("Get Favourites Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const addFavourite = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (car.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Only active car listings can be added to favourites.",
      });
    }

    await Favourite.create({ user: req.userId, car: carId });

    return res.status(201).json({
      success: true,
      message: "Car added to favourites.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Car is already in your favourites.",
      });
    }
    console.error("Add Favourite Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const removeFavourite = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const deleted = await Favourite.findOneAndDelete({
      user: req.userId,
      car: carId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Favourite not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Car removed from favourites.",
    });
  } catch (error) {
    console.error("Remove Favourite Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const checkFavourite = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    const exists = await Favourite.exists({ user: req.userId, car: carId });

    return res.status(200).json({
      success: true,
      isFavourite: Boolean(exists),
    });
  } catch (error) {
    console.error("Check Favourite Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
