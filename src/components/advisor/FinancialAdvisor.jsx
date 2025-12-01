import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { sendChatMessage, buildFinancialAdvisorPrompt } from '../../services/groqAPI';
import { calculateWithProviderContext } from '../../services/realExchangeRates';
import { useUserSettings } from '../../hooks/useUserSettings';

export default function FinancialAdvisor({ amount, rates, historicalData }) {
  const { settings } = useUserSettings();
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const getAIAdvice = async () => {
    if (!settings.groqApiKey) {
      setAiAdvice('⚠️ Please add your Groq API key in Settings to enable AI advice. Get your free key at https://console.groq.com/keys');
      return;
    }

    setAiLoading(true);
    try {
      // Calculate provider estimates for comprehensive analysis
      const providers = calculateWithProviderContext(parseFloat(amount), rates);

      // Sort providers by estimated amount (highest to lowest = best to worst)
      const sortedProviders = [...providers].sort((a, b) => b.estimatedAmount - a.estimatedAmount);

      const prompt = buildFinancialAdvisorPrompt(rates, amount, historicalData, sortedProviders);
      const messages = [{ role: 'user', content: prompt }];

      const response = await sendChatMessage(messages, settings.groqApiKey, {
        maxTokens: 300,
        temperature: 0.7,
      });

      setAiAdvice(response.choices[0].message.content);
    } catch (error) {
      setAiAdvice('Error getting AI advice. Please check your API key in Settings and try again.');
      console.error('Error:', error);
    }
    setAiLoading(false);
  };

  if (!rates.twdToPhp || !amount) return null;

  return (
    <div
      className="glass rounded-2xl p-4 card fade-in"
      style={{ animationDelay: '0.3s' }}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          AI Financial Advisor
        </h2>
      </div>

      <button
        onClick={getAIAdvice}
        disabled={aiLoading}
        className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold py-3 px-4 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 mb-3"
      >
        {aiLoading ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
            Analyzing...
          </span>
        ) : (
          'Get Smart Advice'
        )}
      </button>

      {aiAdvice && (
        <div className="bg-white/5 rounded-xl p-4 text-sm leading-relaxed">
          {aiAdvice}
        </div>
      )}
    </div>
  );
}
