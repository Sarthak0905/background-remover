import express from "express";
import { createOrder, verifyPayment, getCredits } from "../controllers/paymentController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All payment routes are protected
router.use(authMiddleware);
router.post("/create-order", createOrder);
router.post("/verify",       verifyPayment);
router.get("/credits",       getCredits);

export default router;
