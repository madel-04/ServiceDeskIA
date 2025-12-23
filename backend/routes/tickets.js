const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Ticket = require('../models/Ticket');
const { analyzeImage, basicImageAnalysis, suggestTicketDetails } = require('../utils/aiAnalysis');
const nodemailer = require('nodemailer');

// @route   GET /api/tickets
// @desc    Get all tickets
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // Filter based on user role
    if (req.user.role === 'standard') {
      // Standard users can only see their own tickets
      query.createdBy = req.user._id;
    }
    // Service desk and admin can see all tickets

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by office
    if (req.query.office) {
      query.office = req.query.office;
    }

    const tickets = await Ticket.find(query)
      .populate('createdBy', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('office')
      .sort('-createdAt');

    res.json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/tickets
// @desc    Create new ticket
// @access  Private
router.post('/', protect, upload.array('media', 5), [
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('office').notEmpty(),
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

    const ticketData = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      priority: req.body.priority,
      office: req.body.office,
      workstation: req.body.workstation,
      location: req.body.location,
      createdBy: req.user._id,
      tags: req.body.tags ? JSON.parse(req.body.tags) : []
    };

    // Process uploaded media files
    if (req.files && req.files.length > 0) {
      ticketData.media = [];
      
      for (const file of req.files) {
        const mediaUrl = `/uploads/${file.filename}`;
        const mediaType = file.mimetype.startsWith('image') ? 'image' : 'video';
        
        // Analyze image using AI if it's an image
        let aiAnalysis = null;
        if (mediaType === 'image') {
          try {
            // Try to analyze the image
            const fullUrl = `${req.protocol}://${req.get('host')}${mediaUrl}`;
            aiAnalysis = await analyzeImage(fullUrl);
            
            // Fallback to basic analysis if AI fails
            if (!aiAnalysis || aiAnalysis.tags.length === 0) {
              aiAnalysis = await basicImageAnalysis(file.filename);
            }
          } catch (error) {
            console.error('AI analysis error:', error);
            aiAnalysis = await basicImageAnalysis(file.filename);
          }
        }
        
        ticketData.media.push({
          url: mediaUrl,
          type: mediaType,
          aiAnalysis: aiAnalysis || undefined
        });
      }

      // Get AI suggestions based on first image analysis
      if (ticketData.media[0] && ticketData.media[0].aiAnalysis) {
        ticketData.aiSuggestions = suggestTicketDetails(
          ticketData.media[0].aiAnalysis,
          ticketData.description
        );
        
        // Auto-populate tags from AI analysis
        const aiTags = ticketData.media[0].aiAnalysis.tags || [];
        ticketData.tags = [...new Set([...ticketData.tags, ...aiTags])];
      }
    }

    const ticket = await Ticket.create(ticketData);

    // Populate references
    await ticket.populate('createdBy', 'firstName lastName email');
    await ticket.populate('office');

    res.status(201).json({
      success: true,
      ticket
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/tickets/:id
// @desc    Get ticket by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email profilePhoto')
      .populate('assignedTo', 'firstName lastName email profilePhoto')
      .populate('office');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if user has access to this ticket
    if (req.user.role === 'standard' && 
        ticket.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this ticket'
      });
    }

    res.json({
      success: true,
      ticket
    });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/tickets/:id
// @desc    Update ticket
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check permissions
    const isCreator = ticket.createdBy.toString() === req.user._id.toString();
    const isServiceDesk = req.user.role === 'service_desk' || req.user.role === 'admin';

    if (!isCreator && !isServiceDesk) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ticket'
      });
    }

    // Standard users can only update certain fields
    const allowedUpdates = isServiceDesk
      ? ['title', 'description', 'category', 'priority', 'status', 'assignedTo', 'resolution', 'tags']
      : ['title', 'description'];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedTicket = await Ticket.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('office');

    res.json({
      success: true,
      ticket: updatedTicket
    });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/tickets/:id
// @desc    Delete ticket
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Only creator or admin can delete
    const isCreator = ticket.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ticket'
      });
    }

    await Ticket.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    console.error('Delete ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/tickets/:id/share
// @desc    Share ticket via email
// @access  Private
router.post('/:id/share', protect, [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email')
      .populate('office');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if user has access to this ticket
    if (req.user.role === 'standard' && 
        ticket.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this ticket'
      });
    }

    // Send email (configure nodemailer with your email service)
    // This is a placeholder - you need to configure your email service
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      });

      const emailHtml = `
        <h2>Service Desk Ticket #${ticket._id}</h2>
        <p><strong>Title:</strong> ${ticket.title}</p>
        <p><strong>Description:</strong> ${ticket.description}</p>
        <p><strong>Status:</strong> ${ticket.status}</p>
        <p><strong>Priority:</strong> ${ticket.priority}</p>
        <p><strong>Office:</strong> ${ticket.office.name}</p>
        <p><strong>Created by:</strong> ${ticket.createdBy.firstName} ${ticket.createdBy.lastName}</p>
      `;

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: req.body.email,
        subject: `Service Desk Ticket: ${ticket.title}`,
        html: emailHtml
      });

      res.json({
        success: true,
        message: 'Ticket shared successfully'
      });
    } catch (emailError) {
      console.error('Email error:', emailError);
      res.json({
        success: true,
        message: 'Ticket information prepared (email service not configured)'
      });
    }
  } catch (error) {
    console.error('Share ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/tickets/stats/overview
// @desc    Get ticket statistics (admin only)
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin', 'service_desk'), async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: { $ne: 'closed' } });
    const closedTickets = await Ticket.countDocuments({ status: 'closed' });
    const urgentTickets = await Ticket.countDocuments({ priority: 'urgent', status: { $ne: 'closed' } });

    const ticketsByStatus = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const ticketsByCategory = await Ticket.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        total: totalTickets,
        open: openTickets,
        closed: closedTickets,
        urgent: urgentTickets,
        byStatus: ticketsByStatus,
        byCategory: ticketsByCategory
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
