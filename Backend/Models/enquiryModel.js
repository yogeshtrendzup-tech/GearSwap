import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Car reference is required"],
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Buyer reference is required"],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Seller reference is required"],
    },
    buyerName: {
      type: String,
      trim: true,
      default: "",
    },
    buyerEmail: {
      type: String,
      trim: true,
      default: "",
    },
    buyerPhone: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      required: [true, "Enquiry message is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["New", "Responded", "Closed"],
      default: "New",
    },
    responseMessage: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent invalid buyer === seller enquiry
enquirySchema.pre("validate", function () {
  if (
    this.buyer &&
    this.seller &&
    this.buyer.toString() === this.seller.toString()
  ) {
    throw new Error("Buyer and seller cannot be the same user.");
  }
});

enquirySchema.index({ buyer: 1, createdAt: -1 });
enquirySchema.index({ seller: 1, createdAt: -1 });
enquirySchema.index({ car: 1 });
enquirySchema.index({ status: 1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
