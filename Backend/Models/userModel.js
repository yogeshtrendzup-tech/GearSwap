import mongoose from "mongoose";
import bcrypt from "bcrypt";

const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user"],
      default: "user",
      immutable: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    accountStatus: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    securityQuestion: {
      type: String,
      trim: true,
      default: "",
    },
    securityAnswerHash: {
      type: String,
      select: false,
      default: "",
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    resetTokenHash: {
      type: String,
      select: false,
      default: "",
    },
    resetTokenExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    forgotAttempts: {
      type: Number,
      select: false,
      default: 0,
    },
    forgotLockedUntil: {
      type: Date,
      select: false,
      default: null,
    },
    favourites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
      },
    ],
    freeListingCredits: {
      type: Number,
      default: 2,
      min: 0,
    },
    paidListingCredits: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalListingsCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPackagesPurchased: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password once if plain text, and keep isBlocked & accountStatus in sync
userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    if (!BCRYPT_HASH_REGEX.test(this.password)) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  if (this.isModified("accountStatus")) {
    this.isBlocked = this.accountStatus === "blocked";
  } else if (this.isModified("isBlocked")) {
    this.accountStatus = this.isBlocked ? "blocked" : "active";
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
