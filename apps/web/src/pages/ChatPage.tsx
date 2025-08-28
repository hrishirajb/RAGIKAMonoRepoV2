import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import ChatInput from '../components/ChatInput';
import { Category, Project, Chat, Message } from '../types';

const API_URL = import.meta.env.VITE_API_URL || '';

const ChatPage: React.FC = () => {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentProject, setCurrentProject] = useState<string | null>(null);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | ''>('');

  // Fetch categories and projects
  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API_URL}/api/categories`)
      .then((res) => setCategories(res.data))
      .catch(() => {});
    axios
      .get(`${API_URL}/api/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setProjects(res.data);
        if (res.data.length > 0) setCurrentProject(res.data[0].id);
      })
      .catch(() => {});
  }, [token]);

  // Fetch chats when currentProject changes
  useEffect(() => {
    if (!token || !currentProject) return;
    axios
      .get(`${API_URL}/api/chats`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { projectId: currentProject },
      })
      .then((res) => {
        setChats(res.data);
        if (res.data.length > 0) setCurrentChatId(res.data[0].id);
      })
      .catch(() => {});
  }, [token, currentProject]);

  // Fetch messages when currentChatId changes
  useEffect(() => {
    if (!token || !currentChatId) return;
    axios
      .get(`${API_URL}/api/chats/${currentChatId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data.Messages || []))
      .catch(() => {});
  }, [token, currentChatId]);

  const handleSend = async (text: string) => {
    if (!token || !currentChatId) return;
    const categoryId = selectedCategory || undefined;
    try {
      const res = await axios.post(
        `${API_URL}/api/chats/${currentChatId}/query`,
        { query: text, categoryId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Append both user and assistant messages to chat
      setMessages((prev) => [...prev, ...res.data.messages]);
    } catch {
      alert('Failed to send message');
    }
  };

  const handleNewChat = async () => {
    if (!token || !currentProject) return;
    const title = `Chat ${chats.length + 1}`;
    try {
      const res = await axios.post(
        `${API_URL}/api/chats`,
        { projectId: currentProject, title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChats((prev) => [res.data, ...prev]);
      setCurrentChatId(res.data.id);
      setMessages([]);
    } catch {
      alert('Failed to create chat');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-700 flex items-center space-x-4">
          <select
            value={currentProject || ''}
            onChange={(e) => setCurrentProject(e.target.value)}
            className="bg-gray-800 p-2 rounded"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button onClick={handleNewChat} className="bg-green-600 hover:bg-green-700 p-2 rounded">
            New Chat
          </button>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-gray-800 p-2 rounded"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-1">
          <div className="w-64 border-r border-gray-700 overflow-y-auto">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => {
                  setCurrentChatId(chat.id);
                }}
                className={`p-2 cursor-pointer hover:bg-gray-700 ${
                  currentChatId === chat.id ? 'bg-gray-700' : ''
                }`}
              >
                {chat.title}
              </div>
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            <ChatWindow messages={messages} />
            <ChatInput onSend={handleSend} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;