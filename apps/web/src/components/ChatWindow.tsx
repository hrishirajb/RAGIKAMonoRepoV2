import React from 'react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages }) => {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-xs md:max-w-md lg:max-w-lg break-words p-3 rounded-lg ${
              msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-100'
            }`}
          >
            <div className="whitespace-pre-wrap">{msg.content}</div>
            {msg.citations && msg.citations.length > 0 && (
              <div className="mt-2 text-xs text-gray-300">
                Citations:{' '}
                {msg.citations.map((cit, idx) => (
                  <span key={idx} className="mr-2">
                    [Doc {cit.documentId}, Chunk {cit.chunkIndex}]
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatWindow;