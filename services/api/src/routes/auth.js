import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Session } from '../models/index.js';
import crypto from 'crypto';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// Helper to generate JWT and session
async function generateToken(user) {
  // Create session record
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000); // 7 days
  await Session.create({ sessionId, userId: user.id, expiresAt });
  const payload = { id: user.id, role: user.role, sessionId };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  return token;
}

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    let assignedRole = 'user';
    if (role === 'admin') {
      // Only allow creating admin if no admins exist
      const adminCount = await User.count({ where: { role: 'admin' } });
      if (adminCount === 0) {
        assignedRole = 'admin';
      }
    }
    const user = await User.create({ email, passwordHash, role: assignedRole });
    const token = await generateToken(user);
    return res.status(201).json({ user: { id: user.id, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = await generateToken(user);
    return res.json({ user: { id: user.id, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  return res.json({ user: { id: req.user.id, email: req.user.email, role: req.user.role } });
});

export default router;