const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  category: {
    type: String,
    enum: ['hardware', 'software', 'network', 'facility', 'other'],
    default: 'other'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in-progress', 'closed'],
    default: 'open'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  office: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Office',
    required: true
  },
  workstation: {
    type: String,
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  media: [{
    url: String,
    type: {
      type: String,
      enum: ['image', 'video']
    },
    aiAnalysis: {
      tags: [String],
      objects: [String],
      description: String,
      confidence: Number
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  aiSuggestions: {
    category: String,
    priority: String,
    relatedIssues: [String],
    confidence: Number
  },
  resolution: {
    type: String,
    default: ''
  },
  closedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create geospatial index
ticketSchema.index({ location: '2dsphere' });

// Update timestamp on save
ticketSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set closedAt when status changes to closed
  if (this.status === 'closed' && !this.closedAt) {
    this.closedAt = Date.now();
  }
  
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);
