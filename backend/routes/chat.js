const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const Message = require('../models/Message');
const Ticket = require('../models/Ticket');

// @route   GET /api/chat/:ticketId
// @desc    Get all messages for a ticket
// @access  Private
router.get('/:ticketId', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if user has access to this ticket
    const isCreator = ticket.createdBy.toString() === req.user._id.toString();
    const isAssigned = ticket.assignedTo && ticket.assignedTo.toString() === req.user._id.toString();
    const isServiceDesk = req.user.role === 'service_desk' || req.user.role === 'admin';

    if (!isCreator && !isAssigned && !isServiceDesk) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this chat'
      });
    }

    const messages = await Message.find({ ticket: req.params.ticketId })
      .populate('sender', 'firstName lastName profilePhoto role')
      .sort('createdAt');

    res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/chat/:ticketId
// @desc    Send a message in a ticket
// @access  Private
router.post('/:ticketId', protect, [
  body('message').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const ticket = await Ticket.findById(req.params.ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if user has access to this ticket
    const isCreator = ticket.createdBy.toString() === req.user._id.toString();
    const isAssigned = ticket.assignedTo && ticket.assignedTo.toString() === req.user._id.toString();
    const isServiceDesk = req.user.role === 'service_desk' || req.user.role === 'admin';

    if (!isCreator && !isAssigned && !isServiceDesk) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send messages in this ticket'
      });
    }

    const message = await Message.create({
      ticket: req.params.ticketId,
      sender: req.user._id,
      message: req.body.message,
      attachments: req.body.attachments || []
    });

    await message.populate('sender', 'firstName lastName profilePhoto role');

    // Emit socket event for real-time chat
    const io = req.app.get('io');
    io.to(req.params.ticketId).emit('new-message', {
      ticketId: req.params.ticketId,
      message
    });

    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/chat/:messageId/read
// @desc    Mark message as read
// @access  Private
router.put('/:messageId/read', protect, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.messageId,
      { isRead: true },
      { new: true }
    ).populate('sender', 'firstName lastName profilePhoto role');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
