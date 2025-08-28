import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { Project, Chat, Message, Document, DocumentChunk, Category } from '../models/index.js';

const router = express.Router();

// Create a new chat
router.post('/', authenticate, async (req, res) => {
  try {
    const { projectId, title } = req.body;
    if (!projectId || !title) {
      return res.status(400).json({ message: 'projectId and title are required' });
    }
    const project = await Project.findByPk(projectId);
    if (!project || project.userId !== req.user.id) {
      return res.status(404).json({ message: 'Project not found' });
    }
    const chat = await Chat.create({ projectId, userId: req.user.id, title });
    return res.status(201).json(chat);
  } catch (err) {
    console.error('Create chat error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// List chats for current user, optional projectId filter
router.get('/', authenticate, async (req, res) => {
  try {
    const { projectId } = req.query;
    const where = { userId: req.user.id };
    if (projectId) where.projectId = projectId;
    const chats = await Chat.findAll({ where, order: [['createdAt', 'DESC']] });
    return res.json(chats);
  } catch (err) {
    console.error('List chats error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get chat details with messages
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const chat = await Chat.findByPk(id, { include: [{ model: Message, order: [['createdAt', 'ASC']] }] });
    if (!chat || chat.userId !== req.user.id) {
      return res.status(404).json({ message: 'Chat not found' });
    }
    return res.json(chat);
  } catch (err) {
    console.error('Get chat error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Handle chat query: send message and generate assistant response using stub
router.post('/:id/query', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { query, categoryId } = req.body;
    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }
    const chat = await Chat.findByPk(id);
    if (!chat || chat.userId !== req.user.id) {
      return res.status(404).json({ message: 'Chat not found' });
    }
    // Save user message
    const userMsg = await Message.create({ chatId: chat.id, userId: req.user.id, role: 'user', content: query });
    // Retrieve relevant document chunks (stub retrieval)
    let chunks = [];
    // Determine documents accessible to the user
    if (categoryId) {
      // filter by category
      const docs = await Document.findAll({ where: { userId: req.user.id, categoryId }, include: [DocumentChunk] });
      for (const d of docs) {
        chunks.push(...d.DocumentChunks);
      }
    } else {
      const docs = await Document.findAll({ where: { userId: req.user.id }, include: [DocumentChunk] });
      for (const d of docs) {
        chunks.push(...d.DocumentChunks);
      }
    }
    let answer = 'Sorry, I could not find an answer.';
    let citations = [];
    if (chunks.length > 0) {
      // For stub: take first chunk
      const firstChunk = chunks[0];
      answer = firstChunk.content.slice(0, 200) + '...';
      citations = [{ documentId: firstChunk.documentId, chunkIndex: firstChunk.chunkIndex }];
    }
    // Save assistant message
    const assistantMsg = await Message.create({ chatId: chat.id, userId: null, role: 'assistant', content: answer, citations });
    return res.json({ messages: [userMsg, assistantMsg] });
  } catch (err) {
    console.error('Chat query error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;