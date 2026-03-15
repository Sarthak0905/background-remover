import Razorpay from "razorpay";
import crypto   from "crypto";
import User     from "../models/User.js";

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Credit plans (amounts in ₹)
export const PLANS = {
  basic:   { credits: 50,  amount: 499,  label: "Basic"   },  // ₹499
  pro:     { credits: 150, amount: 999,  label: "Pro"     },  // ₹999
  premium: { credits: 500, amount: 2499, label: "Premium" },  // ₹2499
};

// ── POST /api/payment/create-order ────────────────────
export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) {
      return res.status(400).json({ success: false, message: "Invalid plan selected" });
    }

    const options = {
      amount:   plan.amount * 100,   // Razorpay uses paise
      currency: "INR",
      receipt:  `bg_${planId}_${Date.now()}`,
      notes: {
        userId:  req.user.id.toString(),
        credits: plan.credits.toString(),
        planId,
      },
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,   // frontend needs this to open checkout
    });
  } catch (error) {
    console.error("Order creation error:", error.message);
    res.status(500).json({ success: false, message: "Failed to create payment order" });
  }
};

// ── POST /api/payment/verify ──────────────────────────
// Client calls this after Razorpay checkout succeeds
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planId,
    } = req.body;

    // 1. Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    // 2. Add credits to user
    const plan = PLANS[planId];
    if (!plan) {
      return res.status(400).json({ success: false, message: "Invalid plan" });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { credits: plan.credits } },
      { new: true }
    );

    console.log(`✅ Added ${plan.credits} credits to user ${req.user.id}`);

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      credits: user.credits,
    });
  } catch (error) {
    console.error("Verification error:", error.message);
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

// ── GET /api/payment/credits ──────────────────────────
export const getCredits = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("credits");
    res.status(200).json({ success: true, credits: user.credits });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch credits" });
  }
};
