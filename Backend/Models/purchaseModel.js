import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ListingPackage",
      required: [true, "Package reference is required"],
    },
    packageName: {
      type: String,
      trim: true,
      default: "",
    },
    amount: {
      type: Number,
      required: [true, "Amount in INR is required"],
      min: [1, "Amount must be positive"],
    },
    amountInPaise: {
      type: Number,
      required: [true, "Amount in paise is required"],
      min: [100, "Amount in paise must be at least 100"],
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    razorpayOrderId: {
      type: String,
      required: [true, "Razorpay order ID is required"],
      unique: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    razorpaySignature: {
      type: String,
      select: false,
    },
    razorpaySignatureVerified: {
      type: Boolean,
      default: false,
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    failureReason: {
      type: String,
      trim: true,
      default: "",
    },
    creditsAdded: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditedAt: {
      type: Date,
      default: null,
    },
    verifiedVia: {
      type: String,
      enum: ["", "CHECKOUT", "WEBHOOK"],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

purchaseSchema.index({ user: 1, createdAt: -1 });
purchaseSchema.index({ paymentStatus: 1, createdAt: -1 });

const Purchase = mongoose.model("Purchase", purchaseSchema);

export default Purchase;
