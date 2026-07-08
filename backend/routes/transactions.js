const express = require("express");

const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");

const router = express.Router();

function normalizeAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return null;
  }

  return Math.round(amount * 100) / 100;
}

function parseDate(value, label) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    const err = new Error(`${label} must be a valid date`);
    err.status = 400;
    throw err;
  }

  return date;
}

router.post("/", auth, async (req, res, next) => {
  try {
    const amount = normalizeAmount(req.body.amount);

    if (amount === null || amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      amount,
    });

    return res.status(201).json({
      transaction: {
        id: transaction._id,
        amount: transaction.amount,
        createdAt: transaction.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/total", auth, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: "startDate and endDate are required" });
    }

    const start = parseDate(startDate, "startDate");
    const end = parseDate(endDate, "endDate");

    if (start > end) {
      return res.status(400).json({ message: "startDate must be before endDate" });
    }

    const [result] = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
        },
      },
    ]);

    return res.json({
      totalAmount: Math.round((result?.totalAmount || 0) * 100) / 100,
      transactionCount: result?.transactionCount || 0,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
