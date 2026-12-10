import mongoose from "mongoose";

const listingPackageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Package name is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Package price is required"],
      min: [1, "Package price must be positive"],
    },
    credits: {
      type: Number,
      required: [true, "Listing credits count is required"],
      min: [1, "Package must grant at least 1 credit"],
    },
    validity: {
      type: String,
      trim: true,
      default: "Lifetime (No Expiry)",
    },
    features: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const ListingPackage = mongoose.model("ListingPackage", listingPackageSchema);

export default ListingPackage;
