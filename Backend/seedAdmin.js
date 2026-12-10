import dotenv from "dotenv";
import bcrypt from "bcrypt";

import connectDB from "./config/db.js";
import Admin from "./Models/adminModel.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_EMAIL?.trim() || !ADMIN_PASSWORD) {
      throw new Error("Admin email or password is missing in .env");
    }

    const normalizedEmail = ADMIN_EMAIL.toLowerCase().trim();

    // Check whether admin already exists
    const existingAdmin = await Admin.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      process.exit(0);
    }

    // Hash password once (Admin model has no pre-save hash hook)
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await Admin.create({
      name: ADMIN_NAME?.trim() || "GearSwap Admin",
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
