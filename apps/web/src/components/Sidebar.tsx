import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="w-60 bg-gray-800 text-gray-100 min-h-screen p-4 flex flex-col">
      <h1 className="text-xl font-bold mb-4">RAGIKA</h1>
      <nav className="flex-1 space-y-2">
        <Link to="/" className="block p-2 hover:bg-gray-700 rounded">Chat</Link>
        <Link to="/upload" className="block p-2 hover:bg-gray-700 rounded">Upload</Link>
        <Link to="/categories" className="block p-2 hover:bg-gray-700 rounded">Categories</Link>
        {user?.role === 'admin' && <Link to="/admin" className="block p-2 hover:bg-gray-700 rounded">Admin</Link>}
      </nav>
      <div className="mt-4">
        {user ? (
          <>
            <div className="mb-2 text-sm">Logged in as {user.email}</div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="w-full p-2 bg-red-600 hover:bg-red-700 text-white rounded"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="block p-2 bg-blue-600 hover:bg-blue-700 text-white rounded mb-2 text-center">Login</Link>
            <Link to="/register" className="block p-2 bg-green-600 hover:bg-green-700 text-white rounded text-center">Register</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Sidebar;