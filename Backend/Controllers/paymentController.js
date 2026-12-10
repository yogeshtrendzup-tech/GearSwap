import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import User from "../Models/userModel.js";
import ListingPackage from "../Models/listingPackageModel.js";
import Purchase from "../Models/purchaseModel.js";
import ListingCreditHistory from "../Models/listingCreditHistoryModel.js";
import Notification from "../Models/notificationModel.js";
import {
  runWithOptionalTransaction,
  ensureDefaultPackageAndUserCredits,
} from "../utils/creditHelpers.js";

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured on the server.");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const safeTimingEqualHex = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
};

const formatCreditSummary = (userDoc) => {
  const free = Number(userDoc?.freeListingCredits ?? 0);
  const paid = Number(userDoc?.paidListingCredits ?? 0);
  return {
    freeListingCredits: free,
    paidListingCredits: paid,
    totalAvailableCredits: free + paid,
    totalListingsCreated: Number(userDoc?.totalListingsCreated ?? 0),
    totalPackagesPurchased: Number(userDoc?.totalPackagesPurchased ?? 0),
  };
};

/**
 * Idempotently mark a purchase SUCCESS and credit the user's paidListingCredits.
 */
const creditPurchaseIdempotently = async ({
  orderId,
  paymentId,
  verifiedVia,
  signatureVerified = true,
}) => {
  return runWithOptionalTransaction(async (session) => {
    const findOpts = session ? { session } : {};
    const purchase = await Purchase.findOne({ razorpayOrderId: orderId }, null, findOpts);
    if (!purchase) {
      return { notFound: true };
    }

    const pkg = await ListingPackage.findById(purchase.package, null, findOpts);
    const creditsToAdd = Number(pkg?.credits || 5);

    // Atomically transition PENDING/FAILED -> SUCCESS only if not already credited
    const updatedPurchase = await Purchase.findOneAndUpdate(
      {
        _id: purchase._id,
        creditedAt: null,
        paymentStatus: { $ne: "SUCCESS" },
      },
      {
        $set: {
          paymentStatus: "SUCCESS",
          razorpayPaymentId: paymentId,
          razorpaySignatureVerified: signatureVerified,
          creditsAdded: creditsToAdd,
          creditedAt: new Date(),
          verifiedVia,
          failureReason: "",
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updatedPurchase) {
      // Already credited (duplicate verify or webhook)
      const currentUser = await User.findById(purchase.user, null, findOpts);
      return {
        alreadyCredited: true,
        purchase,
        credits: formatCreditSummary(currentUser),
      };
    }

    const updatedUser = await User.findByIdAndUpdate(
      purchase.user,
      {
        $inc: {
          paidListingCredits: creditsToAdd,
          totalPackagesPurchased: 1,
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    const historyPayload = {
      user: purchase.user,
      action: "PACKAGE_PURCHASED",
      credits: creditsToAdd,
      creditType: "PAID",
      balanceAfter: {
        free: updatedUser?.freeListingCredits ?? 0,
        paid: updatedUser?.paidListingCredits ?? 0,
      },
      purchase: updatedPurchase._id,
      description: `Purchased ${purchase.packageName || pkg?.name || "Seller Pack"} (+${creditsToAdd} paid listing credits)`,
    };

    const notifPayload = {
      user: purchase.user,
      title: "Listing Credits Added",
      message: `Payment successful! ${creditsToAdd} listing credits from ${purchase.packageName || pkg?.name || "GearSwap Seller Pack"} have been added to your account.`,
      type: "package_purchased",
      link: "/user/buy-credits",
    };

    if (session) {
      await ListingCreditHistory.create([historyPayload], { session });
      await Notification.create([notifPayload], { session });
    } else {
      await ListingCreditHistory.create(historyPayload);
      await Notification.create(notifPayload);
    }

    return {
      alreadyCredited: false,
      purchase: updatedPurchase,
      credits: formatCreditSummary(updatedUser),
    };
  });
};

// ================= USER: GET CREDITS =================
export const getListingCredits = async (req, res) => {
  try {
    await ensureDefaultPackageAndUserCredits();
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({
      success: true,
      credits: formatCreditSummary(user),
    });
  } catch (error) {
    console.error("Get Listing Credits Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ================= USER: GET ACTIVE PACKAGES =================
export const getListingPackages = async (req, res) => {
  try {
    await ensureDefaultPackageAndUserCredits();
    const packages = await ListingPackage.find({ isActive: true }).sort({ price: 1 });
    return res.status(200).json({
      success: true,
      packages,
    });
  } catch (error) {
    console.error("Get Listing Packages Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ================= USER: PAYMENT HISTORY =================
export const getUserPaymentHistory = async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.userId })
      .populate("package", "name price credits validity")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      purchases,
    });
  } catch (error) {
    console.error("Get Payment History Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ================= USER: CREDIT HISTORY =================
export const getUserCreditHistory = async (req, res) => {
  try {
    const history = await ListingCreditHistory.find({ user: req.userId })
      .populate("car", "name brand model year status")
      .populate("purchase", "packageName amount razorpayOrderId paymentStatus")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get Credit History Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ================= PAYMENT: CREATE RAZORPAY ORDER =================
export const createOrder = async (req, res) => {
  try {
    await ensureDefaultPackageAndUserCredits();
    const { packageId } = req.body;

    if (!packageId || !mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({
        success: false,
        message: "Valid package ID is required.",
      });
    }

    const pkg = await ListingPackage.findById(packageId);
    if (!pkg || !pkg.isActive) {
      return res.status(404).json({
        success: false,
        message: "Selected listing package is not available.",
      });
    }

    const amountInPaise = Math.round(Number(pkg.price) * 100);
    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid package price configuration.",
      });
    }

    const razorpay = getRazorpayClient();
    const receipt = `gs_${req.userId.slice(-6)}_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: req.userId,
        packageId: pkg._id.toString(),
        packageName: pkg.name,
        credits: String(pkg.credits),
      },
    });

    const purchase = await Purchase.create({
      user: req.userId,
      package: pkg._id,
      packageName: pkg.name,
      amount: pkg.price,
      amountInPaise,
      currency: "INR",
      razorpayOrderId: order.id,
      paymentStatus: "PENDING",
    });

    return res.status(201).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      package: {
        id: pkg._id,
        name: pkg.name,
        price: pkg.price,
        credits: pkg.credits,
        validity: pkg.validity,
      },
      purchaseId: purchase._id,
    });
  } catch (error) {
    console.error("Create Razorpay Order Error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to initiate payment order.",
    });
  }
};

// ================= PAYMENT: VERIFY SIGNATURE & CAPTURE =================
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment verification parameters.",
      });
    }

    const purchase = await Purchase.findOne({ razorpayOrderId: razorpay_order_id });
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Payment order record not found.",
      });
    }

    if (purchase.user.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to verify this payment.",
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({
        success: false,
        message: "Razorpay secret is not configured.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!safeTimingEqualHex(expectedSignature, razorpay_signature)) {
      await Purchase.findOneAndUpdate(
        { _id: purchase._id, paymentStatus: "PENDING" },
        {
          $set: {
            paymentStatus: "FAILED",
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignatureVerified: false,
            failureReason: "Invalid Razorpay signature",
          },
        }
      );

      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    // Confirm captured status from Razorpay API
    const razorpay = getRazorpayClient();
    const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      !paymentDetails ||
      paymentDetails.order_id !== razorpay_order_id ||
      paymentDetails.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: `Payment is not captured (status: ${paymentDetails?.status || "unknown"}).`,
      });
    }

    const result = await creditPurchaseIdempotently({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      verifiedVia: "CHECKOUT",
      signatureVerified: true,
    });

    if (result?.notFound) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      alreadyCredited: Boolean(result.alreadyCredited),
      message: result.alreadyCredited
        ? "Payment already verified and credits added."
        : "Payment verified! Listing credits added to your account.",
      credits: result.credits,
      purchase: result.purchase,
    });
  } catch (error) {
    console.error("Verify Payment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Payment verification failed.",
    });
  }
};

// ================= PAYMENT: MARK FAILED / CANCELLED =================
export const markPaymentFailed = async (req, res) => {
  try {
    const { razorpay_order_id, reason } = req.body;
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: "Order ID is required." });
    }

    const purchase = await Purchase.findOneAndUpdate(
      {
        razorpayOrderId: razorpay_order_id,
        user: req.userId,
        paymentStatus: "PENDING",
      },
      {
        $set: {
          paymentStatus: "FAILED",
          failureReason: String(reason || "Payment cancelled or failed by user").slice(0, 250),
        },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      purchase,
    });
  } catch (error) {
    console.error("Mark Payment Failed Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ================= PAYMENT: RAZORPAY WEBHOOK (RAW BODY) =================
export const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    if (!webhookSecret) {
      return res.status(500).json({
        success: false,
        message: "Webhook secret is not configured.",
      });
    }

    const rawBody = req.rawBody || (Buffer.isBuffer(req.body) ? req.body : null);
    if (!rawBody || !signature) {
      return res.status(400).json({
        success: false,
        message: "Missing webhook payload or signature.",
      });
    }

    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (!safeTimingEqualHex(expectedSig, String(signature))) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    const event =
      typeof req.body === "object" && !Buffer.isBuffer(req.body)
        ? req.body
        : JSON.parse(rawBody.toString("utf8"));

    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const paymentId = paymentEntity?.id;
      if (orderId && paymentId) {
        await creditPurchaseIdempotently({
          orderId,
          paymentId,
          verifiedVia: "WEBHOOK",
          signatureVerified: true,
        });
      }
    } else if (eventType === "payment.failed") {
      const orderId = paymentEntity?.order_id;
      if (orderId) {
        await Purchase.findOneAndUpdate(
          { razorpayOrderId: orderId, paymentStatus: "PENDING" },
          {
            $set: {
              paymentStatus: "FAILED",
              razorpayPaymentId: paymentEntity?.id || undefined,
              failureReason:
                paymentEntity?.error_description || "Payment failed via webhook",
            },
          }
        );
      }
    } else if (eventType === "refund.processed" || eventType === "payment.refunded") {
      const paymentId = paymentEntity?.id;
      if (paymentId) {
        await Purchase.findOneAndUpdate(
          { razorpayPaymentId: paymentId },
          { $set: { paymentStatus: "REFUNDED" } }
        );
      }
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    console.error("Razorpay Webhook Error:", error.message);
    return res.status(500).json({ success: false, message: "Webhook processing error" });
  }
};

// ================= ADMIN: PACKAGES & PAYMENTS =================
export const getAllPackagesAdmin = async (req, res) => {
  try {
    await ensureDefaultPackageAndUserCredits();
    const packages = await ListingPackage.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, packages });
  } catch (error) {
    console.error("Admin Get Packages Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const createPackageAdmin = async (req, res) => {
  try {
    const { name, description, price, credits, validity, features } = req.body;
    if (!name?.trim() || !price || !credits) {
      return res.status(400).json({
        success: false,
        message: "Package name, price, and credits are required.",
      });
    }

    const existing = await ListingPackage.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A package with this name already exists.",
      });
    }

    const pkg = await ListingPackage.create({
      name: name.trim(),
      description: description?.trim() || "",
      price: Number(price),
      credits: Number(credits),
      validity: validity?.trim() || "Lifetime (No Expiry)",
      features: Array.isArray(features) ? features : [],
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Listing package created.",
      package: pkg,
    });
  } catch (error) {
    console.error("Admin Create Package Error:", error.message);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create package.",
    });
  }
};

export const updatePackageAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID." });
    }

    const { name, description, price, credits, validity, isActive, features } = req.body;
    const pkg = await ListingPackage.findById(id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Package not found." });
    }

    if (name !== undefined && name.trim()) pkg.name = name.trim();
    if (description !== undefined) pkg.description = String(description).trim();
    if (price !== undefined && Number(price) > 0) pkg.price = Number(price);
    if (credits !== undefined && Number(credits) >= 1) pkg.credits = Number(credits);
    if (validity !== undefined && validity.trim()) pkg.validity = validity.trim();
    if (typeof isActive === "boolean") pkg.isActive = isActive;
    if (Array.isArray(features)) pkg.features = features;

    await pkg.save();

    return res.status(200).json({
      success: true,
      message: "Package updated successfully.",
      package: pkg,
    });
  } catch (error) {
    console.error("Admin Update Package Error:", error.message);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update package.",
    });
  }
};

export const togglePackageStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid package ID." });
    }

    const pkg = await ListingPackage.findById(id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Package not found." });
    }

    pkg.isActive = !pkg.isActive;
    await pkg.save();

    return res.status(200).json({
      success: true,
      message: `Package ${pkg.isActive ? "activated" : "deactivated"}.`,
      package: pkg,
    });
  } catch (error) {
    console.error("Admin Toggle Package Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getAllPurchasesAdmin = async (req, res) => {
  try {
    const { search, status, startDate, endDate } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (status && status !== "ALL") {
      filter.paymentStatus = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search?.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const matchedUsers = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select("_id");
      const userIds = matchedUsers.map((u) => u._id);

      filter.$or = [
        { razorpayOrderId: regex },
        { razorpayPaymentId: regex },
        { packageName: regex },
        ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
      ];
    }

    const [purchases, total, statsAgg] = await Promise.all([
      Purchase.find(filter)
        .populate("user", "name email phone")
        .populate("package", "name price credits")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Purchase.countDocuments(filter),
      Purchase.aggregate([
        {
          $group: {
            _id: "$paymentStatus",
            count: { $sum: 1 },
            totalAmount: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const summary = {
      totalRevenue: 0,
      successCount: 0,
      pendingCount: 0,
      failedCount: 0,
      refundedCount: 0,
    };

    statsAgg.forEach((row) => {
      if (row._id === "SUCCESS") {
        summary.totalRevenue = row.totalAmount;
        summary.successCount = row.count;
      } else if (row._id === "PENDING") {
        summary.pendingCount = row.count;
      } else if (row._id === "FAILED") {
        summary.failedCount = row.count;
      } else if (row._id === "REFUNDED") {
        summary.refundedCount = row.count;
      }
    });

    return res.status(200).json({
      success: true,
      purchases,
      summary,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin Get Purchases Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getAllCreditHistoryAdmin = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      ListingCreditHistory.find()
        .populate("user", "name email")
        .populate("car", "name brand model year status")
        .populate("purchase", "razorpayOrderId amount paymentStatus")
        .populate("admin", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ListingCreditHistory.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      history,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin Get Credit History Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const manualAdjustCreditsAdmin = async (req, res) => {
  try {
    const { userId, creditType = "PAID", delta, reason } = req.body;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "Valid user ID is required." });
    }
    const numericDelta = Number(delta);
    if (!Number.isInteger(numericDelta) || numericDelta === 0) {
      return res.status(400).json({
        success: false,
        message: "Credit adjustment must be a non-zero integer.",
      });
    }
    if (!reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "A reason is required for manual credit adjustments.",
      });
    }

    const field = creditType === "FREE" ? "freeListingCredits" : "paidListingCredits";
    const query =
      numericDelta < 0
        ? { _id: userId, [field]: { $gte: Math.abs(numericDelta) } }
        : { _id: userId };

    const updatedUser = await User.findOneAndUpdate(
      query,
      { $inc: { [field]: numericDelta } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: "User not found or insufficient credits for deduction.",
      });
    }

    await ListingCreditHistory.create({
      user: updatedUser._id,
      action: "ADMIN_ADJUSTMENT",
      credits: numericDelta,
      creditType: creditType === "FREE" ? "FREE" : "PAID",
      balanceAfter: {
        free: updatedUser.freeListingCredits ?? 0,
        paid: updatedUser.paidListingCredits ?? 0,
      },
      admin: req.adminId,
      description: `Admin adjustment: ${reason.trim()}`,
    });

    return res.status(200).json({
      success: true,
      message: "Credits adjusted and recorded in audit log.",
      credits: formatCreditSummary(updatedUser),
    });
  } catch (error) {
    console.error("Admin Adjust Credits Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
