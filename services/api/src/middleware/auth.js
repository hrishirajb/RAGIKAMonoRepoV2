import jwt from 'jsonwebtoken';
import { User, Session } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// Middleware to verify JWT and attach user to request
export async function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findByPk(payload.id);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    // Optionally verify session
    if (payload.sessionId) {
      const session = await Session.findOne({ where: { sessionId: payload.sessionId, userId: user.id } });
      if (!session || new Date() > session.expiresAt) {
        return res.status(401).json({ message: 'Session expired' });
      }
    }
    req.user = user;
    req.tokenPayload = payload;
    return next();
  } catch (err) {
    console.error('JWT error', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden: admin only' });
}