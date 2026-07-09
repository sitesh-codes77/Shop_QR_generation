const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const auth = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9._-]{2,64}$/;

function createToken(user) {
  return jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "90d",
  });
}

function cleanUpiId(value) {
  return typeof value === "string" ? value.trim() : "";
}

async function issueSession(user, statusCode, res) {
  const token = createToken(user);

  return res.status(statusCode).json({
    token,
    upiId: user.upiId,
    shopName: user.shopName || "",
    expiresIn: "90d",
  });
}

router.post("/setup", async (req, res, next) => {
  try {
    const rawUpiId = typeof req.body.upiId === "string" ? req.body.upiId : "";
    const rawConfirmUpiId = typeof req.body.confirmUpiId === "string" ? req.body.confirmUpiId : "";
    const upiId = cleanUpiId(rawUpiId);
    const confirmUpiId = cleanUpiId(rawConfirmUpiId);
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const shopName = typeof req.body.shopName === "string" ? req.body.shopName.trim() : "";

    if (!upiId || !confirmUpiId || !password) {
      return res.status(400).json({ message: "UPI ID, confirmation, and password are required" });
    }

    if (rawUpiId !== rawConfirmUpiId) {
      return res.status(400).json({ message: "UPI IDs do not match exactly" });
    }

    if (rawUpiId !== upiId || rawConfirmUpiId !== confirmUpiId) {
      return res.status(400).json({ message: "Remove extra spaces from the UPI ID fields" });
    }

    if (!UPI_REGEX.test(upiId)) {
      return res.status(400).json({ message: "Enter a valid UPI ID, for example name@bank" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ upiId });

    if (existingUser) {
      const passwordMatches = await bcrypt.compare(password, existingUser.passwordHash);

      if (!passwordMatches) {
        return res.status(401).json({ message: "Incorrect password for this UPI ID" });
      }

      existingUser.shopName = shopName;
      await existingUser.save();

      return issueSession(existingUser, 200, res);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ upiId, passwordHash, shopName });

    return issueSession(user, 201, res);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This UPI ID is already registered" });
    }

    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const upiId = cleanUpiId(req.body.upiId);
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!upiId || !password) {
      return res.status(400).json({ message: "UPI ID and password are required" });
    }

    const user = await User.findOne({ upiId });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    return issueSession(user, 200, res);
  } catch (err) {
    return next(err);
  }
});

router.get("/me", auth, (req, res) => {
  res.json({
    upiId: req.user.upiId,
    shopName: req.user.shopName || "",
  });
});

module.exports = router;
