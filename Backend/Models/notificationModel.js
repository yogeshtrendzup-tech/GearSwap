import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    title: {
      type: String,
      required: [true, "Notification title is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Notification message is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: [
        "enquiry",
        "listing",
        "success",
        "warning",
        "info",
        "listing_approved",
        "listing_rejected",
        "new_enquiry",
        "enquiry_response",
        "listing_sold",
        "package_purchased",
        "credit_refund",
        "general",
      ],
      default: "general",
    },
    relatedCar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      default: null,
    },
    relatedEnquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      default: null,
    },
    read: {
      type: Boolean,
      default: false,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    link: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Keep read and isRead synchronized for backward compatibility
notificationSchema.pre("save", function () {
  if (this.isModified("isRead")) {
    this.read = this.isRead;
  } else if (this.isModified("read")) {
    this.isRead = this.read;
  }
});

notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
