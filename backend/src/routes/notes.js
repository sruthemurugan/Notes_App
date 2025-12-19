const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Note = require('../models/Note');
const jwt = require('jsonwebtoken');


const authMiddleware = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    res.status(401).json({ error: 'Invalid token' });
  }
};


router.get('/', authMiddleware, async (req, res) => {
  try {
    console.log('Fetching notes for user:', req.userId);
    const notes = await Note.find({ user: req.userId })
      .sort({ updatedAt: -1 });
    
    console.log(`Found ${notes.length} notes`);
    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});


router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;
    console.log('Creating note:', { title, content, userId: req.userId });
    
    if (!title || !content) {
      return res.status(400).json({ 
        error: 'Title and content are required' 
      });
    }

    const note = new Note({
      title,
      content,
      user: req.userId
    });

    await note.save();
    console.log(' Note created:', note._id);
    res.status(201).json(note);
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});


router.put('/:id', authMiddleware, async (req, res) => {
  console.log('=== UPDATE NOTE REQUEST ===');
  console.log('Request params:', req.params);
  console.log('Request body:', req.body);
  console.log('User ID:', req.userId);
  
  try {
    const { title, content } = req.body;
    const noteId = req.params.id;

    console.log('Updating note ID:', noteId);
    console.log('New title:', title);
    console.log('New content:', content);

    
    if (!title || !content) {
      console.log('Validation failed: title or content missing');
      return res.status(400).json({ 
        error: 'Title and content are required' 
      });
    }

    
    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      console.log('Invalid note ID format:', noteId);
      return res.status(400).json({ error: 'Invalid note ID format' });
    }

    console.log('Finding note to update...');
    
    const note = await Note.findOneAndUpdate(
      { 
        _id: new mongoose.Types.ObjectId(noteId), 
        user: new mongoose.Types.ObjectId(req.userId) 
      },
      { 
        title, 
        content 
      },
      { 
        new: true, 
        runValidators: true 
      }
    );

    console.log('Update result:', note);

    if (!note) {
      console.log('Note not found or user not authorized');
      return res.status(404).json({ 
        error: 'Note not found or you do not have permission to update it' 
      });
    }

    console.log('Note updated successfully:', note._id);
    res.json({
      message: 'Note updated successfully',
      note: note
    });

  } catch (error) {
    console.error('UPDATE ERROR DETAILS:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ 
        error: 'Validation failed',
        details: messages 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to update note',
      details: error.message 
    });
  }
});


router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const noteId = req.params.id;
    console.log('Deleting note:', { noteId, userId: req.userId });

    const note = await Note.findOneAndDelete({
      _id: noteId,
      user: req.userId
    });

    if (!note) {
      console.log('Note not found or not owned by user');
      return res.status(404).json({ error: 'Note not found' });
    }

    console.log('Note deleted:', noteId);
    res.json({ 
      message: 'Note deleted successfully',
      noteId: noteId
    });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;