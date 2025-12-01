import React from 'react';
import ChatInterface from '../components/chat/ChatInterface';
import { useUserSettings } from '../hooks/useUserSettings';

export default function ChatPage() {
  const { settings } = useUserSettings();

  return <ChatInterface apiKey={settings.groqApiKey} />;
}
