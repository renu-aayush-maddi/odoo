import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  category: {
    type: String,
    required: true,
    enum: ['Technical', 'Billing', 'General', 'Feature Request', 'Bug Report']
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Pending', 'Resolved', 'Closed'],
    default: 'Open'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  attachment: {
    filename: String,
    originalName: String,
    path: String,
    size: Number
  },
  votes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    type: {
      type: String,
      enum: ['up', 'down']
    }
  }],
  voteCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate vote count before saving
ticketSchema.pre('save', function(next) {
  const upVotes = this.votes.filter(vote => vote.type === 'up').length;
  const downVotes = this.votes.filter(vote => vote.type === 'down').length;
  this.voteCount = upVotes - downVotes;
  next();
});

export default mongoose.model('Ticket', ticketSchema);
