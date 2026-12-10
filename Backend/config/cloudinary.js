import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadBufferToCloudinary = (buffer, folder = "gearswap") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

export const extractCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (!imageUrl.includes("res.cloudinary.com")) return null;

  const uploadMarker = "/upload/";
  const idx = imageUrl.indexOf(uploadMarker);
  if (idx === -1) return null;

  let afterUpload = imageUrl.slice(idx + uploadMarker.length);
  // Strip optional version prefix like v1733570000/
  afterUpload = afterUpload.replace(/^v\d+\//, "");
  // Strip query string if any
  afterUpload = afterUpload.split("?")[0];
  // Strip file extension
  const lastDot = afterUpload.lastIndexOf(".");
  if (lastDot !== -1) {
    afterUpload = afterUpload.slice(0, lastDot);
  }
  return afterUpload || null;
};

export const deleteFromCloudinaryByUrl = async (imageUrl) => {
  try {
    const publicId = extractCloudinaryPublicId(imageUrl);
    if (!publicId) return null;
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
  } catch (error) {
    console.error("Cloudinary Delete Error:", error.message);
    return null;
  }
};

export const deleteMultipleFromCloudinary = async (imageUrls = []) => {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) return;
  await Promise.allSettled(
    imageUrls.map((url) => deleteFromCloudinaryByUrl(url))
  );
};

export default cloudinary;
