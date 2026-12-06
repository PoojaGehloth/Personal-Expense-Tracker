
const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const authMiddleware = require("../middleware/authMiddleware");

// Protect all expense routes
router.use(authMiddleware);

// Add Expense
router.post("/", async (req, res) => {
    try {
        const { title, amount, category, date, description } = req.body;

        const expense = new Expense({
            user: req.userId,
            title,
            amount,
            category,
            date,
            description
        });

        await expense.save();

        res.status(201).json(expense);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// View Logged-in User's Expenses
router.get("/", async (req, res) => {
    try {
        const expenses = await Expense.find({
            user: req.userId
        }).sort({ date: -1 });

        res.json(expenses);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Update Expense
router.put("/:id", async (req, res) => {
    try {
        const { title, amount, category, date, description } = req.body;

        const updates = {};

        if (title !== undefined) updates.title = title;
        if (amount !== undefined) updates.amount = amount;
        if (category !== undefined) updates.category = category;
        if (date !== undefined) updates.date = date;
        if (description !== undefined) updates.description = description;

        const expense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            updates,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json(expense);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// Delete Expense
router.delete("/:id", async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
