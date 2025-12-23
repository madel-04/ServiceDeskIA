const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const Office = require('../models/Office');

// @route   GET /api/offices
// @desc    Get all offices
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const offices = await Office.find({ isActive: true }).sort('name');
    
    res.json({
      success: true,
      count: offices.length,
      offices
    });
  } catch (error) {
    console.error('Get offices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/offices
// @desc    Create new office (admin only)
// @access  Private/Admin
router.post('/', protect, authorize('admin'), [
  body('name').trim().notEmpty(),
  body('location.coordinates').isArray({ min: 2, max: 2 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const office = await Office.create(req.body);

    res.status(201).json({
      success: true,
      office
    });
  } catch (error) {
    console.error('Create office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/offices/:id
// @desc    Get office by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const office = await Office.findById(req.params.id);
    
    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.json({
      success: true,
      office
    });
  } catch (error) {
    console.error('Get office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/offices/:id
// @desc    Update office (admin only)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const office = await Office.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.json({
      success: true,
      office
    });
  } catch (error) {
    console.error('Update office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/offices/:id
// @desc    Delete office (admin only)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const office = await Office.findByIdAndDelete(req.params.id);

    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.json({
      success: true,
      message: 'Office deleted successfully'
    });
  } catch (error) {
    console.error('Delete office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/offices/nearby/:lat/:lng
// @desc    Get offices near coordinates
// @access  Private
router.get('/nearby/:lat/:lng', protect, async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const maxDistance = req.query.distance || 10000; // 10km default

    const offices = await Office.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    });

    res.json({
      success: true,
      count: offices.length,
      offices
    });
  } catch (error) {
    console.error('Get nearby offices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
