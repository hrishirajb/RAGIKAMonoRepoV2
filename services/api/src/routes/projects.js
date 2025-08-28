import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { Project, Document, Chat, Category, DocumentChunk, Message } from '../models/index.js';

const router = express.Router();

// Create a new project
router.post('/', authenticate, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    const project = await Project.create({ name, userId: req.user.id });
    return res.status(201).json(project);
  } catch (err) {
    console.error('Create project error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// List projects for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const projects = await Project.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
    return res.json(projects);
  } catch (err) {
    console.error('List projects error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get a project with its documents and chats
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByPk(id, {
      where: { userId: req.user.id },
      include: [
        {
          model: Document,
          include: [Category],
        },
        {
          model: Chat,
          include: [{ model: Message }],
        },
      ],
    });
    if (!project || project.userId !== req.user.id) {
      return res.status(404).json({ message: 'Project not found' });
    }
    return res.json(project);
  } catch (err) {
    console.error('Get project error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;