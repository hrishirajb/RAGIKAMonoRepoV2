export interface Category {
  id: string;
  name: string;
  createdAt?: string;
}

export interface Document {
  id: string;
  title: string;
  categoryId: string;
  userId: string;
  projectId?: string;
  createdAt?: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
}

export interface Project {
  id: string;
  name: string;
  userId: string;
  createdAt?: string;
}

export interface Chat {
  id: string;
  title: string;
  projectId: string;
  userId: string;
  createdAt?: string;
}

export interface Message {
  id: string;
  chatId: string;
  userId: string | null;
  role: 'user' | 'assistant';
  content: string;
  citations?: { documentId: string; chunkIndex: number }[];
  createdAt?: string;
}