import React, { useState } from 'react';
import { Send } from 'lucide-react';

export default function ChatInput({ onSend, disabled }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message);
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about exchange rates, transfer timing, or anything..."
        disabled={disabled}
        rows={1}
        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all resize-none disabled:opacity-50"
        style={{ minHeight: '48px', maxHeight: '120px' }}
      />
      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold px-4 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}
