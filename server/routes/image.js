import express  from "express";
import { removeBg, getHistory, deleteImage } from "../controllers/imageController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import upload          from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All image routes require authentication
router.use(authMiddleware);

// POST  /api/image/remove-bg  — upload image + process it
router.post("/remove-bg", upload.single("image"), removeBg);

// GET   /api/image/history    — fetch user's past results
router.get("/history", getHistory);

// DELETE /api/image/:id       — delete a record + its Cloudinary files
router.delete("/:id", deleteImage);

export default router;
