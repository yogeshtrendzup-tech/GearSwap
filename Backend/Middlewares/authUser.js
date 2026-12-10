import jwt from "jsonwebtoken";
import User from "../Models/userModel.js";

const authUser = async (req, res, next) => {
  try {
    const token = req.cookies?.userToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login again.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id || decoded.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user || user.role !== "user") {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please login again.",
      });
    }

    if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({
        success: false,
        message: "Session invalidated. Please login again.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please login again.",
    });
  }
};

export default authUser;
