const express = require('express');
const axios = require('axios');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// TMDB API proxy
app.use('/api/tmdb', async (req, res) => {
  try {
    const tmdbUrl = `https://api.themoviedb.org/3${req.path.replace('/api/tmdb', '')}`;
    const response = await axios({
      method: req.method,
      url: tmdbUrl,
      params: {
        ...req.query,
        api_key: process.env.TMDB_API_KEY
      },
      data: req.body
    });
    res.json(response.data);
  } catch (error) {
    console.error('TMDB API Error:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch from TMDB API'
    });
  }
});

// Football API proxy - using Livescore API
app.use('/api/football', async (req, res) => {
  try {
    const endpoint = req.path.replace('/api/football', '');
    const footballUrl = `https://livescore-api.com/api-client${endpoint}`;
    const response = await axios.get(footballUrl, {
      params: {
        ...req.query,
        key: 'PqDegVN5ojnaLQsuSJ4W7fQhijl1fMCSqCUaaEHUoIjJjqUE3xVxZz4IK7lx'
      }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Football API Error:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch football data'
    });
  }
});

// TheSportsDB API proxy for match reviews and enhanced data
app.use('/api/sportsdb', async (req, res) => {
  try {
    const endpoint = req.path.replace('/api/sportsdb', '');
    const sportsDbUrl = `https://www.thesportsdb.com/api/v1/json/3${endpoint}`;
    const response = await axios.get(sportsDbUrl, {
      params: req.query
    });
    res.json(response.data);
  } catch (error) {
    console.error('TheSportsDB API Error:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch sports data'
    });
  }
});

// Authentication routes
const USERS_FILE = path.join(__dirname, 'users.json');

// Helper function to read users from file
const readUsers = async () => {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to write users to file
const writeUsers = async (users) => {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
};

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const users = await readUsers();
    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: users.length + 1,
      name,
      email,
      password: hashedPassword,
      joinDate: new Date().toISOString().split('T')[0],
      preferences: {
        favoriteGenres: [],
        watchHistory: [],
        downloads: [],
        reminders: [],
        continueWatching: []
      },
      subscription: {
        plan: 'Free',
        expiresAt: null,
        features: ['Basic Streaming']
      }
    };

    users.push(newUser);
    await writeUsers(users);

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        joinDate: newUser.joinDate,
        preferences: newUser.preferences,
        subscription: newUser.subscription
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = await readUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        joinDate: user.joinDate,
        preferences: user.preferences,
        subscription: user.subscription
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
