import axios       from "axios";
import FormData    from "form-data";
import cloudinary  from "../config/cloudinary.js";
import User        from "../models/User.js";
import ImageRecord from "../models/ImageRecord.js";

// ── Helper: upload a buffer to Cloudinary ────────────
const uploadBufferToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

// ── POST /api/image/remove-bg ─────────────────────────
export const removeBg = async (req, res) => {
  try {
    // 1. Check a file was actually uploaded
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file provided" });
    }

    const user = await User.findById(req.user.id);

    // 2. Check the user has enough credits
    if (user.credits <= 0) {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits. Please purchase more to continue.",
      });
    }

    // 3. Send the image buffer to Remove.bg API
    const formData = new FormData();
    formData.append("image_file", req.file.buffer, {
      filename:    req.file.originalname,
      contentType: req.file.mimetype,
    });
    formData.append("size", "auto");

    const removeBgResponse = await axios.post(
      "https://api.remove.bg/v1.0/removebg",
      formData,
      {
        headers: {
          "X-Api-Key": process.env.REMOVE_BG_API_KEY,
          ...formData.getHeaders(),
        },
        responseType: "arraybuffer",  // get back raw binary PNG data
        timeout: 30000,               // 30s timeout
      }
    );

    const processedBuffer = Buffer.from(removeBgResponse.data);

    // 4. Upload ORIGINAL image to Cloudinary
    const originalUpload = await uploadBufferToCloudinary(req.file.buffer, {
      folder:        "bgeraser/originals",
      resource_type: "image",
    });

    // 5. Upload PROCESSED image (transparent PNG) to Cloudinary
    const processedUpload = await uploadBufferToCloudinary(processedBuffer, {
      folder:        "bgeraser/processed",
      resource_type: "image",
      format:        "png",
    });

    // 6. Deduct 1 credit from the user
    user.credits -= 1;
    await user.save();

    // 7. Save the image record to MongoDB
    const imageRecord = await ImageRecord.create({
      userId:               user._id,
      originalUrl:          originalUpload.secure_url,
      processedUrl:         processedUpload.secure_url,
      cloudinaryOriginalId:  originalUpload.public_id,
      cloudinaryProcessedId: processedUpload.public_id,
      fileSize:             req.file.size,
    });

    // 8. Return the result
    res.status(200).json({
      success: true,
      message: "Background removed successfully",
      data: {
        originalUrl:  imageRecord.originalUrl,
        processedUrl: imageRecord.processedUrl,
        creditsLeft:  user.credits,
        recordId:     imageRecord._id,
      },
    });
  } catch (error) {
    // Handle Remove.bg specific errors
    if (error.response?.status === 402) {
      return res.status(402).json({ success: false, message: "Remove.bg API credits exhausted" });
    }
    if (error.response?.status === 400) {
      return res.status(400).json({ success: false, message: "Invalid image. Please upload a clear photo." });
    }
    console.error("Remove-bg error:", error.message);
    res.status(500).json({ success: false, message: "Failed to process image. Please try again." });
  }
};

// ── GET /api/image/history ────────────────────────────
export const getHistory = async (req, res) => {
  try {
    const records = await ImageRecord.find({ userId: req.user.id })
      .sort({ createdAt: -1 })   // newest first
      .limit(50);

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    console.error("History error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch history" });
  }
};

// ── DELETE /api/image/:id ─────────────────────────────
export const deleteImage = async (req, res) => {
  try {
    const record = await ImageRecord.findOne({
      _id:    req.params.id,
      userId: req.user.id,       // ensure ownership
    });

    if (!record) {
      return res.status(404).json({ success: false, message: "Image record not found" });
    }

    // Delete both images from Cloudinary
    if (record.cloudinaryOriginalId) {
      await cloudinary.uploader.destroy(record.cloudinaryOriginalId);
    }
    if (record.cloudinaryProcessedId) {
      await cloudinary.uploader.destroy(record.cloudinaryProcessedId);
    }

    await record.deleteOne();

    res.status(200).json({ success: true, message: "Image deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error.message);
    res.status(500).json({ success: false, message: "Failed to delete image" });
  }
};
