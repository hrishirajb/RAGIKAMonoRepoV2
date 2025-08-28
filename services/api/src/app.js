import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './models/index.js';
import { authenticate } from './middleware/auth.js';

// Import routes
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import documentRoutes from './routes/documents.js';
import projectRoutes from './routes/projects.js';
import chatRoutes from './routes/chats.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount routes with prefix /api
app.use('/api/auth', (req, res, next) => {
  // attach user from auth middleware if exists
  next();
}, authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

export default app;