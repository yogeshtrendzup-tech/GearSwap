import mongoose from "mongoose";
import bcrypt from "bcrypt";

const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$/;

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Admin name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Admin email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin"],
      default: "admin",
      immutable: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Hash password exactly once if modified and not already a bcrypt hash
adminSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  if (BCRYPT_HASH_REGEX.test(this.password)) return;
  this.password = await bcrypt.hash(this.password, 12);
});

adminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
