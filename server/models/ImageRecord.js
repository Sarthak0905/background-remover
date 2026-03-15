import mongoose from "mongoose";

const imageRecordSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    originalUrl: {
      type:     String,
      required: true,
    },
    processedUrl: {
      type:     String,
      required: true,
    },
    cloudinaryOriginalId:  { type: String },
    cloudinaryProcessedId: { type: String },
    fileSize:              { type: Number },   // bytes
    status: {
      type:    String,
      enum:    ["success", "failed"],
      default: "success",
    },
  },
  { timestamps: true }
);

const ImageRecord = mongoose.model("ImageRecord", imageRecordSchema);
export default ImageRecord;
