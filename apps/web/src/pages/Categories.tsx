import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Category } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '';

const CategoriesPage: React.FC = () => {
  const { token, user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');

  const fetchCategories = () => {
    axios.get(`${API_URL}/api/categories`).then((res) => setCategories(res.data));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await axios.post(
        `${API_URL}/api/categories`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setName('');
      fetchCategories();
    } catch {
      alert('Failed to create');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    if (!confirm('Delete this category?')) return;
    try {
      await axios.delete(`${API_URL}/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCategories();
    } catch {
      alert('Failed to delete');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      <Sidebar />
      <div className="flex-1 p-4">
        <h2 className="text-xl mb-4">Categories</h2>
        {user?.role === 'admin' && (
          <form onSubmit={handleCreate} className="mb-4 flex space-x-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New category"
              className="p-2 bg-gray-700 rounded flex-1"
              required
            />
            <button type="submit" className="bg-green-600 hover:bg-green-700 p-2 rounded">
              Add
            </button>
          </form>
        )}
        <div className="space-y-2">
          {categories.map((c) => (
            <div key={c.id} className="bg-gray-800 p-2 rounded flex justify-between items-center">
              <span>{c.name}</span>
              {user?.role === 'admin' && (
                <button
                  onClick={() => handleDelete(c.id)}
                  className="bg-red-600 hover:bg-red-700 p-1 px-2 rounded text-sm"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;