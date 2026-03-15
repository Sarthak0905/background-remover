import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";

// ── Route imports ─────────────────────────────────────
import authRoutes    from "./routes/auth.js";
import imageRoutes   from "./routes/image.js";
import paymentRoutes from "./routes/payment.js";

const app = express();

// ── Connect to MongoDB ────────────────────────────────
connectDB();

// ── Global Middleware ─────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "🎉 BgEraser API is running!" });
});

app.use("/api/auth",    authRoutes);
app.use("/api/image",   imageRoutes);
app.use("/api/payment", paymentRoutes);

// ── 404 Handler ───────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Global Error Handler ──────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || "Server error" });
});

// ── Start Server ──────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
