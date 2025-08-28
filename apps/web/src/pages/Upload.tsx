import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Category, Project, Document } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '';

const Upload: React.FC = () => {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    if (!token) return;
    axios.get(`${API_URL}/api/categories`).then((res) => setCategories(res.data));
    axios
      .get(`${API_URL}/api/projects`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setProjects(res.data));
    axios
      .get(`${API_URL}/api/documents`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setDocuments(res.data));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !categoryId) {
      alert('Please fill all required fields');
      return;
    }
    try {
      const res = await axios.post(
        `${API_URL}/api/documents`,
        { title, content, categoryId, projectId: projectId || undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Document uploaded successfully');
      setTitle('');
      setContent('');
      setProjectId('');
      // refresh documents
      setDocuments((prev) => [...prev, res.data.document]);
    } catch (err) {
      alert('Failed to upload');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      <Sidebar />
      <div className="flex-1 p-4">
        <h2 className="text-xl mb-4">Upload Document</h2>
        <form onSubmit={handleSubmit} className="bg-gray-800 p-4 rounded mb-6">
          <div className="mb-4">
            <label className="block mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded h-40"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
              required
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block mb-1">Project (optional)</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full p-2 bg-gray-700 rounded"
            >
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="bg-green-600 hover:bg-green-700 p-2 rounded">
            Upload
          </button>
        </form>
        <h3 className="text-lg mb-2">Your Documents</h3>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-gray-800 p-2 rounded">
              <div className="font-bold">{doc.title}</div>
              <div className="text-sm text-gray-400">
                Category: {categories.find((c) => c.id === doc.categoryId)?.name || 'Unknown'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Upload;