import bcrypt      from "bcryptjs";
import jwt         from "jsonwebtoken";
import User        from "../models/User.js";

// ── Helper: sign a JWT ────────────────────────────────
const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── POST /api/auth/register ───────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Basic field check
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // 2. Check if email already taken
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    // 3. Hash password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create user
    const user = await User.create({ name, email, password: hashedPassword });

    // 5. Sign token
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id:      user._id,
        name:    user.name,
        email:   user.email,
        credits: user.credits,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

// ── POST /api/auth/login ──────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Basic field check
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // 4. Sign token
    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        id:      user._id,
        name:    user.name,
        email:   user.email,
        credits: user.credits,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

// ── GET /api/auth/me ──────────────────────────────────
// Returns fresh user data (called on app load to restore session)
export const getMe = async (req, res) => {
  try {
    // req.user is attached by authMiddleware
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        credits:      user.credits,
        imageHistory: user.imageHistory,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
