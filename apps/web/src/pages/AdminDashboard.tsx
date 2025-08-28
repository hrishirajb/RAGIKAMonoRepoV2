import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || '';

interface Stats {
  usersCount: number;
  categoriesCount: number;
  documentsCount: number;
  projectsCount: number;
  chatsCount: number;
  messagesCount: number;
}

interface AdminUser {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    if (!token || user?.role !== 'admin') return;
    axios
      .get(`${API_URL}/api/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setStats(res.data))
      .catch(() => {});
    axios
      .get(`${API_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUsers(res.data))
      .catch(() => {});
  }, [token, user]);

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      <Sidebar />
      <div className="flex-1 p-4">
        <h2 className="text-xl mb-4">Admin Dashboard</h2>
        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Users</div>
              <div className="text-2xl font-bold">{stats.usersCount}</div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Categories</div>
              <div className="text-2xl font-bold">{stats.categoriesCount}</div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Documents</div>
              <div className="text-2xl font-bold">{stats.documentsCount}</div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Projects</div>
              <div className="text-2xl font-bold">{stats.projectsCount}</div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Chats</div>
              <div className="text-2xl font-bold">{stats.chatsCount}</div>
            </div>
            <div className="bg-gray-800 p-4 rounded">
              <div className="text-sm text-gray-400">Messages</div>
              <div className="text-2xl font-bold">{stats.messagesCount}</div>
            </div>
          </div>
        ) : (
          <div>Loading...</div>
        )}
        <h3 className="text-lg mb-2">Users</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-gray-800 rounded">
            <thead>
              <tr>
                <th className="p-2 text-left">Email</th>
                <th className="p-2 text-left">Role</th>
                <th className="p-2 text-left">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-gray-700">
                  <td className="p-2">{u.email}</td>
                  <td className="p-2 capitalize">{u.role}</td>
                  <td className="p-2 text-sm text-gray-400">{new Date(u.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;