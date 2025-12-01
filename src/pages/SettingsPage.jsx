import React, { useState, useEffect } from 'react';
import { Settings, Save, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import RateAlerts from '../components/settings/RateAlerts';

export default function SettingsPage() {
  const { user } = useAuth();
  const [groqApiKey, setGroqApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setGroqApiKey(data.groq_api_key || '');
      }
    } catch (error) {
      // Table might not exist yet or user has no preferences
      console.log('No existing preferences found');
    }
  };

  const saveSettings = async () => {
    if (!user) {
      toast.error('Please log in to save settings');
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.from('user_preferences').upsert(
        {
          user_id: user.id,
          groq_api_key: groqApiKey,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      if (error) throw error;

      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings. Make sure the database is set up.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-6 h-6 text-yellow-400" />
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>

        <div className="space-y-6">
          {/* Groq API Key */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Groq API Key
            </label>
            <p className="text-xs text-gray-400 mb-3">
              Get your free API key from{' '}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-yellow-400 hover:underline"
              >
                console.groq.com/keys
              </a>
            </p>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={groqApiKey}
                onChange={(e) => setGroqApiKey(e.target.value)}
                placeholder="gsk_..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                {showApiKey ? (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Your API key is stored securely and never shared.
            </p>
          </div>

          {/* Save Button */}
          <button
            onClick={saveSettings}
            disabled={saving || !groqApiKey}
            className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold py-3 px-4 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Settings
              </>
            )}
          </button>

          {/* Info Card */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-300 text-sm mb-1">
                  Why do I need an API key?
                </h3>
                <p className="text-xs text-blue-200/80 leading-relaxed">
                  The chatbot uses Groq AI to provide personalized financial advice. By using your own API key, you get free access to the AI (Groq offers generous free tier) and your conversations remain private.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rate Alerts Section */}
      <div className="glass rounded-2xl p-6 mt-4">
        <RateAlerts />
      </div>
    </>
  );
}
