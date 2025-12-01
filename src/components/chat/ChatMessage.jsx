import React from 'react';
import { User, Bot } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-yellow-500' : 'bg-purple-500'
      }`}>
        {isUser ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
      </div>

      <div className={`flex-1 ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block max-w-[85%] rounded-2xl p-3 ${
          isUser
            ? 'bg-yellow-500 text-gray-900'
            : 'bg-white/10 text-white'
        }`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
        {message.timestamp && (
          <p className="text-xs text-gray-500 mt-1">
            {formatRelativeTime(new Date(message.timestamp).getTime())}
          </p>
        )}
      </div>
    </div>
  );
}
