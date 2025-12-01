import React, { useEffect, useRef, useState } from 'react';
import { Trash2, Sparkles } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { useChat } from '../../hooks/useChat';

export default function ChatInterface({ apiKey }) {
  const { messages, loading, sendMessage, clearChat } = useChat(apiKey);
  const messagesEndRef = useRef(null);
  const [showWelcome, setShowWelcome] = useState(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    if (messages.length > 0) {
      setShowWelcome(false);
    }
  }, [messages]);

  const handleSend = (message) => {
    sendMessage(message);
  };

  if (!apiKey) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">API Key Required</h3>
        <p className="text-gray-400 text-sm mb-4">
          Please add your Groq API key in Settings to use the chatbot.
        </p>
        <a
          href="/settings"
          className="inline-block bg-yellow-500 text-gray-900 font-semibold px-6 py-2 rounded-lg hover:bg-yellow-400 transition-colors"
        >
          Go to Settings
        </a>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl flex flex-col h-[600px]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <h2 className="font-semibold">AI Chat Assistant</h2>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {showWelcome && messages.length === 0 && (
          <div className="text-center py-12">
            <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Welcome to PesoWise AI!</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              I can help you with exchange rates, transfer timing, savings calculations, and financial advice for TWD to PHP transfers.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-sm text-gray-400">AI is typing...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10">
        <ChatInput onSend={handleSend} disabled={loading} />
      </div>
    </div>
  );
}
