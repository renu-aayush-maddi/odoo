import express from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import { auth, isAgent } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// File upload configuration
const storage = multer.diskStorage({
  destination: join(__dirname, '../uploads/'),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Get all tickets (with filters)
router.get('/', auth, async (req, res) => {
  try {
    const { 
      status, 
      category, 
      priority, 
      sortBy = 'createdAt', 
      sortOrder = 'desc', 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const filter = {};
    
    // Apply filters
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    
    // For regular users, only show their own tickets
    if (req.user.role === 'user') {
      filter.createdBy = req.user._id;
    }
    
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const skip = (page - 1) * limit;
    
    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Ticket.countDocuments(filter);
    
    res.json({
      tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single ticket with comments
router.get('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('votes.user', 'name');
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    
    // Check if user can view this ticket
    if (req.user.role === 'user' && ticket.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const comments = await Comment.find({ ticket: req.params.id })
      .populate('author', 'name email role')
      .sort({ createdAt: 1 });
    
    res.json({ ticket, comments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new ticket
router.post('/', auth, upload.single('attachment'), async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    
    const ticketData = {
      title,
      description,
      category,
      priority,
      createdBy: req.user._id
    };
    
    if (req.file) {
      ticketData.attachment = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size
      };
    }
    
    const ticket = new Ticket(ticketData);
    await ticket.save();
    
    await ticket.populate('createdBy', 'name email');
    
    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update ticket (agents only)
router.put('/:id', auth, isAgent, async (req, res) => {
  try {
    const { status, assignedTo, priority } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (priority) updateData.priority = priority;
    
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('createdBy', 'name email')
     .populate('assignedTo', 'name email');
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vote on ticket
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { type } = req.body; // 'up' or 'down'
    const ticketId = req.params.id;
    const userId = req.user._id;
    
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    
    // Remove existing vote from this user
    ticket.votes = ticket.votes.filter(vote => vote.user.toString() !== userId.toString());
    
    // Add new vote
    ticket.votes.push({ user: userId, type });
    
    await ticket.save();
    
    res.json({ voteCount: ticket.voteCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add comment to ticket
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { content, isInternal = false } = req.body;
    
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    
    // Check if user can comment on this ticket
    if (req.user.role === 'user' && ticket.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const comment = new Comment({
      content,
      author: req.user._id,
      ticket: req.params.id,
      isInternal: req.user.role !== 'user' ? isInternal : false
    });
    
    await comment.save();
    await comment.populate('author', 'name email role');
    
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
