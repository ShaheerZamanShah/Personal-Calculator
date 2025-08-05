const express = require('express');
const { body, validationResult } = require('express-validator');
const Calculation = require('../models/Calculation');
const auth = require('../middleware/auth');

const router = express.Router();

// Get calculation history
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const calculations = await Calculation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Calculation.countDocuments({ userId: req.user._id });

    res.json({
      calculations,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get calculations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Save calculation
router.post('/', [
  body('expression').notEmpty().withMessage('Expression is required'),
  body('result').notEmpty().withMessage('Result is required'),
  body('operation').isIn(['addition', 'subtraction', 'multiplication', 'division', 'percentage', 'square_root', 'power', 'other'])
    .withMessage('Invalid operation type')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { expression, result, operation } = req.body;

    // Get user ID from auth middleware (optional for anonymous calculations)
    const userId = req.user ? req.user._id : null;

    const calculation = new Calculation({
      userId,
      expression,
      result,
      operation
    });

    await calculation.save();

    res.status(201).json({
      message: 'Calculation saved successfully',
      calculation
    });

  } catch (error) {
    console.error('Save calculation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Save calculation (anonymous route)
router.post('/anonymous', [
  body('expression').notEmpty().withMessage('Expression is required'),
  body('result').notEmpty().withMessage('Result is required'),
  body('operation').isIn(['addition', 'subtraction', 'multiplication', 'division', 'percentage', 'square_root', 'power', 'other'])
    .withMessage('Invalid operation type')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { expression, result, operation } = req.body;

    const calculation = new Calculation({
      expression,
      result,
      operation
    });

    await calculation.save();

    res.status(201).json({
      message: 'Calculation saved successfully',
      calculation
    });

  } catch (error) {
    console.error('Save anonymous calculation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete calculation
router.delete('/:id', auth, async (req, res) => {
  try {
    const calculation = await Calculation.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!calculation) {
      return res.status(404).json({ message: 'Calculation not found' });
    }

    await Calculation.findByIdAndDelete(req.params.id);

    res.json({ message: 'Calculation deleted successfully' });

  } catch (error) {
    console.error('Delete calculation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear all calculations for user
router.delete('/', auth, async (req, res) => {
  try {
    await Calculation.deleteMany({ userId: req.user._id });
    res.json({ message: 'All calculations cleared successfully' });
  } catch (error) {
    console.error('Clear calculations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
