import mongoose from "mongoose";
import User from "../Models/userModel.js";
import Car from "../Models/carModel.js";
import ListingPackage from "../Models/listingPackageModel.js";
import ListingCreditHistory from "../Models/listingCreditHistoryModel.js";

/**
 * Runs an operation inside a MongoDB transaction when supported (replica set / Atlas),
 * or falls back to direct atomic operations on standalone MongoDB instances.
 */
export const runWithOptionalTransaction = async (fn) => {
  let session = null;
  try {
    session = await mongoose.startSession();
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (error) {
    const msg = String(error?.message || "");
    const isUnsupportedTx =
      msg.includes("Transaction numbers are only allowed on a replica set") ||
      msg.includes("does not support transactions") ||
      error?.code === 20;

    if (isUnsupportedTx) {
      return fn(null);
    }
    throw error;
  } finally {
    if (session) {
      await session.endSession().catch(() => {});
    }
  }
};

/**
 * Atomically deduct 1 listing credit (free first, then paid).
 * Returns { creditType: "FREE" | "PAID", user }.
 */
export const deductListingCreditAtomic = async (userId, session = null) => {
  const opts = session ? { new: true, session } : { new: true };

  // 1. Consume free credits first
  const freeUpdated = await User.findOneAndUpdate(
    { _id: userId, freeListingCredits: { $gte: 1 } },
    { $inc: { freeListingCredits: -1, totalListingsCreated: 1 } },
    opts
  );

  if (freeUpdated) {
    return { creditType: "FREE", user: freeUpdated };
  }

  // 2. Consume paid credits next
  const paidUpdated = await User.findOneAndUpdate(
    { _id: userId, paidListingCredits: { $gte: 1 } },
    { $inc: { paidListingCredits: -1, totalListingsCreated: 1 } },
    opts
  );

  if (paidUpdated) {
    return { creditType: "PAID", user: paidUpdated };
  }

  return null;
};

/**
 * Roll back 1 deducted credit if car creation fails outside a transaction.
 */
export const rollbackDeductedCredit = async (
  userId,
  creditType,
  session = null
) => {
  if (!creditType || creditType === "NONE") return;
  const field =
    creditType === "PAID" ? "paidListingCredits" : "freeListingCredits";
  const opts = session ? { session } : {};
  await User.findByIdAndUpdate(
    userId,
    { $inc: { [field]: 1, totalListingsCreated: -1 } },
    opts
  );
};

/**
 * Safely refund 1 credit when an admin rejects a listing (at most once per car).
 */
export const refundCreditForRejectedCar = async (carId, session = null) => {
  const opts = session ? { new: true, session } : { new: true };

  // Atomically claim the one-time refund on the car document
  const car = await Car.findOneAndUpdate(
    {
      _id: carId,
      rejectionRefunded: { $ne: true },
      creditTypeUsed: { $in: ["FREE", "PAID"] },
    },
    { $set: { rejectionRefunded: true } },
    opts
  );

  if (!car) {
    return null;
  }

  const creditType = car.creditTypeUsed;
  const field =
    creditType === "PAID" ? "paidListingCredits" : "freeListingCredits";

  const updatedUser = await User.findByIdAndUpdate(
    car.seller,
    { $inc: { [field]: 1 } },
    opts
  );

  if (updatedUser) {
    const historyPayload = {
      user: car.seller,
      action: "REJECTION_REFUND",
      credits: 1,
      creditType,
      balanceAfter: {
        free: updatedUser.freeListingCredits ?? 0,
        paid: updatedUser.paidListingCredits ?? 0,
      },
      car: car._id,
      description: `Refunded 1 ${creditType.toLowerCase()} listing credit for rejected car: ${car.year} ${car.name || `${car.brand} ${car.model}`}`,
    };

    if (session) {
      await ListingCreditHistory.create([historyPayload], { session });
    } else {
      await ListingCreditHistory.create(historyPayload);
    }
  }

  return { car, creditType, user: updatedUser };
};

/**
 * Ensure default GearSwap Seller Pack exists & existing users have credit fields initialized safely.
 */
export const ensureDefaultPackageAndUserCredits = async () => {
  const defaultPkgName = "GearSwap Seller Pack";
  const existingPkg = await ListingPackage.findOne({ name: defaultPkgName });
  if (!existingPkg) {
    await ListingPackage.create({
      name: defaultPkgName,
      description:
        "Unlock 5 additional car listings on GearSwap with lifetime validity and no expiry.",
      price: 5000,
      credits: 5,
      validity: "Lifetime (No Expiry)",
      features: [
        "5 Additional Car Listings",
        "Lifetime Validity",
        "No Expiry",
        "Buy Multiple Times",
      ],
      isActive: true,
    });
  }

  // Safe non-destructive migration for users created before credit fields existed
  await User.updateMany(
    { freeListingCredits: { $exists: false } },
    {
      $set: {
        freeListingCredits: 2,
        paidListingCredits: 0,
        totalListingsCreated: 0,
        totalPackagesPurchased: 0,
      },
    }
  );
};
