import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';

export const useUserSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    groqApiKey: '',
    exchangeApiKey: '',
    defaultAmount: 10000,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadSettings();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setSettings({
          groqApiKey: data.groq_api_key || '',
          exchangeApiKey: data.exchange_api_key || '',
          defaultAmount: data.default_amount || 10000,
        });
      }
    } catch (error) {
      console.log('No settings found, using defaults');
    } finally {
      setLoading(false);
    }
  };

  return { settings, loading, refetch: loadSettings };
};
