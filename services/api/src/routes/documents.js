import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { Category, Document, DocumentChunk, Project, User } from '../models/index.js';
import { chunkText } from '../utils/chunkText.js';

const router = express.Router();

// Create a document
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, categoryId, content, projectId } = req.body;
    if (!title || !categoryId || !content) {
      return res.status(400).json({ message: 'Title, categoryId and content are required' });
    }
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    let project = null;
    if (projectId) {
      project = await Project.findByPk(projectId);
      if (!project || project.userId !== req.user.id) {
        return res.status(404).json({ message: 'Project not found or access denied' });
      }
    }
    const doc = await Document.create({ title, categoryId: category.id, userId: req.user.id, projectId: project ? project.id : null });
    const chunks = chunkText(content);
    // Create chunks
    const chunkInstances = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = await DocumentChunk.create({ documentId: doc.id, content: chunks[i], chunkIndex: i });
      chunkInstances.push(chunk);
    }
    // We could call embedding service here to compute embeddings; stub for now
    return res.status(201).json({ document: doc, chunks: chunkInstances });
  } catch (err) {
    console.error('Create document error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// List documents for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const { categoryId, projectId } = req.query;
    const where = { userId: req.user.id };
    if (categoryId) where.categoryId = categoryId;
    if (projectId) where.projectId = projectId;
    const documents = await Document.findAll({ where, order: [['createdAt', 'DESC']], include: [{ model: Category, attributes: ['id', 'name'] }] });
    return res.json(documents);
  } catch (err) {
    console.error('List documents error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get single document with chunks
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Document.findByPk(id, {
      include: [
        { model: DocumentChunk, order: [['chunkIndex', 'ASC']] },
        { model: Category, attributes: ['id', 'name'] },
        { model: Project, attributes: ['id', 'name'] },
      ],
    });
    if (!doc || doc.userId !== req.user.id) {
      return res.status(404).json({ message: 'Document not found' });
    }
    return res.json(doc);
  } catch (err) {
    console.error('Get document error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;