import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { sendChatMessage } from '../services/groqAPI';
import { calculateWithProviderContext } from '../services/realExchangeRates';
import { useAuth } from '../context/AuthContext';
import { useRates } from '../context/RatesContext';
import { v4 as uuidv4 } from 'uuid';

export const useChat = (apiKey) => {
  const { user } = useAuth();
  const { rates, historicalData } = useRates();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    // Get or create persistent session ID from localStorage
    const storedSessionId = localStorage.getItem('chat_session_id');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    } else {
      const newSessionId = uuidv4();
      localStorage.setItem('chat_session_id', newSessionId);
      setSessionId(newSessionId);
    }
  }, []);

  useEffect(() => {
    if (user && sessionId) {
      loadChatHistory();
    }
  }, [user, sessionId]);

  const loadChatHistory = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('chat_history')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages = data.map((msg) => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.created_at,
      }));

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const buildSystemPrompt = async () => {
    let userContext = '';

    // Fetch user's transfer history
    if (user) {
      try {
        const { data: transfers } = await supabase
          .from('transfer_history')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (transfers && transfers.length > 0) {
          const totalTransferred = transfers.reduce((sum, t) => sum + parseFloat(t.amount_php || 0), 0);
          const totalSavings = transfers.reduce((sum, t) => sum + parseFloat(t.savings_php || 0), 0);

          const recentTransfers = transfers.slice(0, 3).map(t =>
            `  • ${t.amount_twd} TWD → ₱${parseFloat(t.amount_php).toFixed(2)} via ${t.conversion_method}`
          ).join('\n');

          userContext = `\nUSER'S TRANSFER HISTORY:
- Total transfers: ${transfers.length}
- Total transferred: ₱${totalTransferred.toFixed(2)}
- Total savings: ₱${totalSavings.toFixed(2)}
- Recent transfers:\n${recentTransfers}`;
        }
      } catch (error) {
        console.error('Error fetching transfer history:', error);
      }
    }

    // Fetch user's rate alerts
    let alertContext = '';
    if (user) {
      try {
        const { data: alerts } = await supabase
          .from('rate_alerts')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (alerts && alerts.length > 0) {
          const activeAlerts = alerts.filter(a => a.is_active);
          const triggeredAlerts = alerts.filter(a => a.is_triggered);

          // Check which alerts are close to triggering
          const closeAlerts = activeAlerts.filter(alert => {
            if (!rates.twdToPhp) return false;
            const diff = Math.abs(rates.twdToPhp - alert.target_rate);
            const percentDiff = (diff / alert.target_rate) * 100;
            return percentDiff < 2; // Within 2% of target
          });

          const alertsList = activeAlerts.map(a => {
            const distance = rates.twdToPhp ? ((rates.twdToPhp - a.target_rate) / a.target_rate * 100).toFixed(2) : 'N/A';
            const status = closeAlerts.includes(a) ? '🔔 CLOSE!' : a.is_triggered ? '✅ Triggered' : '';
            return `  • ${a.condition === 'above' ? '📈' : '📉'} ${a.target_rate.toFixed(4)} PHP ${status} (${distance}% away)`;
          }).join('\n');

          alertContext = `\nUSER'S RATE ALERTS:
- Active alerts: ${activeAlerts.length}
- Triggered alerts: ${triggeredAlerts.length}
- Alerts close to triggering: ${closeAlerts.length}
${activeAlerts.length > 0 ? `- Alert details:\n${alertsList}` : ''}`;
        }
      } catch (error) {
        console.error('Error fetching rate alerts:', error);
      }
    }

    // Get provider comparisons
    let providerContext = '';
    if (rates.twdToPhp) {
      try {
        const providers = calculateWithProviderContext(10000, rates);
        const sortedProviders = [...providers]
          .filter(p => p.name !== 'Bank Wire Transfer')
          .sort((a, b) => b.estimatedAmount - a.estimatedAmount)
          .slice(0, 3);

        const providerList = sortedProviders.map(p =>
          `  • ${p.name}: Fee ${p.feeRange}, Speed: ${p.speed}`
        ).join('\n');

        providerContext = `\nBEST PROVIDERS (for 10,000 TWD):
${providerList}`;
      } catch (error) {
        console.error('Error calculating providers:', error);
      }
    }

    // Calculate trend analysis
    let trendAnalysis = '';
    if (rates.twdToPhp && historicalData.day30Avg) {
      const percentChange = ((rates.twdToPhp - historicalData.day30Avg) / historicalData.day30Avg * 100).toFixed(2);
      const trend = percentChange > 0 ? 'up' : 'down';
      const distanceFromHigh = historicalData.day30High ? ((rates.twdToPhp / historicalData.day30High - 1) * 100).toFixed(1) : null;
      const distanceFromLow = historicalData.day30Low ? ((rates.twdToPhp / historicalData.day30Low - 1) * 100).toFixed(1) : null;

      trendAnalysis = `\nRATE TRENDS & ANALYSIS:
- Current vs 30-day avg: ${trend} ${Math.abs(percentChange)}%
- 30-day range: ${historicalData.day30Low?.toFixed(4)} - ${historicalData.day30High?.toFixed(4)}
- Current position: ${distanceFromHigh}% from month high, ${distanceFromLow}% above month low
- 7-day average: ${historicalData.day7Avg?.toFixed(4)}
- Trend: Rate is ${trend === 'up' ? 'improving (better time to transfer)' : 'declining (might get better soon)'}`;
    }

    return `You are PesoWise AI, a helpful and friendly financial advisor for TWD to PHP money transfers.

CURRENT MARKET DATA:
- TWD to PHP rate: ${rates.twdToPhp?.toFixed(4) || 'N/A'}
- Data sources: ${rates.sources?.join(', ') || 'Live APIs'}
- Last updated: ${rates.lastUpdated ? new Date(rates.lastUpdated).toLocaleTimeString() : 'N/A'}${trendAnalysis}${providerContext}${userContext}${alertContext}

INSTRUCTIONS:
- Talk naturally and conversationally, like texting a friend who's good with money
- Keep responses SHORT (1-3 sentences max)
- Be casual but helpful - use "you" and "your" freely
- Skip formalities like "I've checked" or "I see" - just give the info
- When greeting, be brief: "Hey! 👋 How can I help?"
- Give direct answers without asking if they want more details
- Use the trend data to predict if rates will improve or if now is a good time
- Give specific advice based on historical patterns
- IMPORTANT: Reference the user's alerts when relevant! Let them know if alerts are close to triggering, already triggered, or if current rates suggest they should update their alerts
- Be proactive about alerts - if a rate is near their target, mention it even if they don't ask`;
  };

  const sendMessage = async (userMessage) => {
    if (!userMessage.trim() || !apiKey) return;

    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setLoading(true);

    try {
      // Save user message to database
      if (user) {
        await supabase.from('chat_history').insert({
          user_id: user.id,
          session_id: sessionId,
          role: 'user',
          content: userMessage,
        });
      }

      // Build conversation history with user context
      const systemPrompt = await buildSystemPrompt();
      const systemMessage = { role: 'system', content: systemPrompt };
      const conversationMessages = [
        systemMessage,
        ...messages.slice(-20).map(({ role, content }) => ({ role, content })), // Last 20 messages for better context
        { role: 'user', content: userMessage },
      ];

      // Get AI response
      const response = await sendChatMessage(conversationMessages, apiKey, {
        maxTokens: 300,
        temperature: 0.7,
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.choices[0].message.content,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Save assistant message to database
      if (user) {
        await supabase.from('chat_history').insert({
          user_id: user.id,
          session_id: sessionId,
          role: 'assistant',
          content: assistantMessage.content,
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please check your API key and try again.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    const newSessionId = uuidv4();
    localStorage.setItem('chat_session_id', newSessionId);
    setSessionId(newSessionId);
  };

  return {
    messages,
    loading,
    sendMessage,
    clearChat,
  };
};
