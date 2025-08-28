import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { User, Category, Document, Project, Chat, Message } from '../models/index.js';

const router = express.Router();

// List all users (admin only)
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'email', 'role', 'createdAt'] });
    return res.json(users);
  } catch (err) {
    console.error('Admin list users error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get system statistics (admin only)
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const [usersCount, categoriesCount, documentsCount, projectsCount, chatsCount, messagesCount] = await Promise.all([
      User.count(),
      Category.count(),
      Document.count(),
      Project.count(),
      Chat.count(),
      Message.count(),
    ]);
    return res.json({ usersCount, categoriesCount, documentsCount, projectsCount, chatsCount, messagesCount });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;