import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Seller reference is required"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Model is required"],
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Manufacturing year is required"],
      min: [1990, "Manufacturing year must be 1990 or later"],
      max: [new Date().getFullYear() + 1, "Manufacturing year cannot be in the far future"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be positive"],
    },
    km: {
      type: Number,
      required: [true, "Kilometres driven is required"],
      min: [0, "Kilometres driven cannot be negative"],
    },
    fuel: {
      type: String,
      required: [true, "Fuel type is required"],
      enum: ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"],
    },
    transmission: {
      type: String,
      required: [true, "Transmission is required"],
      enum: ["Manual", "Automatic", "AMT", "CVT", "DCT"],
    },
    ownership: {
      type: String,
      required: [true, "Ownership is required"],
      enum: ["1st Owner", "2nd Owner", "3rd Owner", "4th+ Owner"],
    },
    registrationLocation: {
      type: String,
      required: [true, "Registration location is required"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Pending Approval", "Active", "Rejected", "Sold"],
      default: "Pending Approval",
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditTypeUsed: {
      type: String,
      enum: ["FREE", "PAID", "NONE"],
      default: "NONE",
    },
    rejectionRefunded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

carSchema.pre("save", function () {
  if (this.brand || this.model) {
    this.name = `${this.brand || ""} ${this.model || ""}`.trim();
  }
});

// Indexes for common queries & searches
carSchema.index({ seller: 1, createdAt: -1 });
carSchema.index({ category: 1, status: 1 });
carSchema.index({ status: 1, createdAt: -1 });
carSchema.index({ brand: 1, model: 1 });
carSchema.index({ city: 1 });
carSchema.index({ price: 1 });

const Car = mongoose.model("Car", carSchema);

export default Car;
