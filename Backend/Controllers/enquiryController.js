import mongoose from "mongoose";
import Enquiry from "../Models/enquiryModel.js";
import Car from "../Models/carModel.js";
import User from "../Models/userModel.js";
import Notification from "../Models/notificationModel.js";

// ================= CREATE ENQUIRY =================
export const createEnquiry = async (req, res) => {
  try {
    const { carId, message, phone } = req.body;

    if (!carId || !mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Valid car ID is required.",
      });
    }

    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Enquiry message is required.",
      });
    }

    const [car, buyer] = await Promise.all([
      Car.findById(carId),
      User.findById(req.userId).select("name email phone"),
    ]);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    if (car.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Enquiries can only be sent for active car listings.",
      });
    }

    if (car.seller.toString() === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot send an enquiry on your own listing.",
      });
    }

    const enquiry = await Enquiry.create({
      car: car._id,
      buyer: req.userId,
      seller: car.seller,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      buyerPhone: phone?.trim() || buyer.phone || "Not provided",
      message: message.trim(),
      status: "New",
    });

    await Notification.create({
      user: car.seller,
      title: "New Buyer Enquiry",
      message: `${buyer.name} sent a new enquiry for your ${car.year} ${car.name}.`,
      type: "new_enquiry",
      relatedCar: car._id,
      relatedEnquiry: enquiry._id,
      link: "/user/enquiries",
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry sent successfully.",
      enquiry,
    });
  } catch (error) {
    console.error("Create Enquiry Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET SENT ENQUIRIES =================
export const getSentEnquiries = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { buyer: req.userId };
    if (status && status !== "All") filter.status = status;

    const enquiries = await Enquiry.find(filter)
      .populate("car", "name brand model year price images city status")
      .populate("seller", "name email phone city")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, enquiries });
  } catch (error) {
    console.error("Get Sent Enquiries Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET RECEIVED ENQUIRIES =================
export const getReceivedEnquiries = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { seller: req.userId };
    if (status && status !== "All") filter.status = status;

    const enquiries = await Enquiry.find(filter)
      .populate("car", "name brand model year price images city status")
      .populate("buyer", "name email phone city")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, enquiries });
  } catch (error) {
    console.error("Get Received Enquiries Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET ALL AUTHORIZED USER ENQUIRIES =================
export const getMyEnquiries = async (req, res) => {
  try {
    const userId = req.userId;
    const { status, search } = req.query;

    const filter = {
      $or: [{ buyer: userId }, { seller: userId }],
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    const enquiries = await Enquiry.find(filter)
      .populate("car", "name brand model year price images city")
      .populate("buyer", "name email phone")
      .populate("seller", "name email phone city")
      .sort({ createdAt: -1 });

    const q = search?.trim().toLowerCase();
    const filtered = q
      ? enquiries.filter(
          (item) =>
            item.car?.name?.toLowerCase().includes(q) ||
            item.buyerName?.toLowerCase().includes(q) ||
            item.seller?.name?.toLowerCase().includes(q) ||
            item.message?.toLowerCase().includes(q)
        )
      : enquiries;

    return res.status(200).json({
      success: true,
      enquiries: filtered,
    });
  } catch (error) {
    console.error("Get My Enquiries Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET SINGLE ENQUIRY DETAILS =================
export const getEnquiryById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findById(id)
      .populate("car", "name brand model year price images city status")
      .populate("buyer", "name email phone city")
      .populate("seller", "name email phone city");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const isParticipant =
      enquiry.buyer?._id?.toString() === req.userId ||
      enquiry.seller?._id?.toString() === req.userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this enquiry.",
      });
    }

    return res.status(200).json({ success: true, enquiry });
  } catch (error) {
    console.error("Get Enquiry By ID Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= RESPOND TO ENQUIRY (SELLER ONLY) =================
export const respondToEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { responseMessage } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!responseMessage?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Response message is required.",
      });
    }

    const enquiry = await Enquiry.findById(id).populate("car", "name year");
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    if (enquiry.seller.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the seller can respond to this enquiry.",
      });
    }

    enquiry.responseMessage = responseMessage.trim();
    enquiry.status = "Responded";
    await enquiry.save();

    await Notification.create({
      user: enquiry.buyer,
      title: "Enquiry Responded",
      message: `Seller responded to your enquiry for ${enquiry.car?.name || "a vehicle"}.`,
      type: "enquiry_response",
      relatedCar: enquiry.car?._id,
      relatedEnquiry: enquiry._id,
      link: "/user/enquiries",
    });

    return res.status(200).json({
      success: true,
      message: "Response sent successfully.",
      enquiry,
    });
  } catch (error) {
    console.error("Respond To Enquiry Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= CLOSE ENQUIRY (PARTICIPANTS ONLY) =================
export const closeEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const isParticipant =
      enquiry.buyer.toString() === req.userId ||
      enquiry.seller.toString() === req.userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to close this enquiry.",
      });
    }

    enquiry.status = "Closed";
    await enquiry.save();

    return res.status(200).json({
      success: true,
      message: "Enquiry closed.",
      enquiry,
    });
  } catch (error) {
    console.error("Close Enquiry Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPDATE ENQUIRY STATUS =================
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!["New", "Responded", "Closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }

    const enquiry = await Enquiry.findById(id).populate("car", "name year");
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const isParticipant =
      enquiry.buyer.toString() === req.userId ||
      enquiry.seller.toString() === req.userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this enquiry.",
      });
    }

    enquiry.status = status;
    await enquiry.save();

    if (status === "Responded" && enquiry.seller.toString() === req.userId) {
      await Notification.create({
        user: enquiry.buyer,
        title: "Enquiry Responded",
        message: `Your enquiry for ${enquiry.car?.name || "a vehicle"} received a response.`,
        type: "enquiry_response",
        relatedCar: enquiry.car?._id,
        relatedEnquiry: enquiry._id,
        link: "/user/enquiries",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Enquiry marked as ${status}.`,
      enquiry,
    });
  } catch (error) {
    console.error("Update Enquiry Status Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
