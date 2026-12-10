import mongoose from "mongoose";

const listingCreditHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    action: {
      type: String,
      enum: [
        "FREE_CREDIT_USED",
        "PAID_CREDIT_USED",
        "PACKAGE_PURCHASED",
        "REJECTION_REFUND",
        "ADMIN_ADJUSTMENT",
      ],
      required: [true, "Credit action is required"],
    },
    credits: {
      type: Number,
      required: [true, "Credit delta is required"],
    },
    creditType: {
      type: String,
      enum: ["FREE", "PAID"],
      default: "FREE",
    },
    balanceAfter: {
      free: { type: Number, default: 0 },
      paid: { type: Number, default: 0 },
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      default: null,
    },
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Purchase",
      default: null,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

listingCreditHistorySchema.index({ user: 1, createdAt: -1 });
listingCreditHistorySchema.index({ action: 1, createdAt: -1 });

const ListingCreditHistory = mongoose.model(
  "ListingCreditHistory",
  listingCreditHistorySchema
);

export default ListingCreditHistory;
