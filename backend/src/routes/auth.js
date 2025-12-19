const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');


router.post('/register', async (req, res) => {
  console.log('Register endpoint called');
  
  try {
    const { username, email, password } = req.body;

  
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'All fields are required' 
      });
    }

   
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    
    const user = new User({
      username,
      email,
      password 
    });

   
    await user.save();
    console.log(' User saved:', user._id);

    
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    
    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      },
      token
    });

  } catch (error) {
    console.error('Registration error:', error.message);
    
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Username or email already exists' 
      });
    }
    
    res.status(500).json({ 
      error: 'Something went wrong',
      details: error.message 
    });
  }
});


router.post('/login', async (req, res) => {
  console.log('=== LOGIN REQUEST ===');
  
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password required' 
      });
    }

   
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found with email:', email);
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    console.log('User found:', user.email);
    console.log('Stored password (hashed):', user.password.substring(0, 20) + '...');
    console.log('Input password:', password);

    
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Password invalid');
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );


    console.log(' Login successful');
    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      },
      token
    });

  } catch (error) {
    console.error(' Login error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      error: 'Something went wrong',
      details: error.message 
    });
  }
});
module.exports = router;